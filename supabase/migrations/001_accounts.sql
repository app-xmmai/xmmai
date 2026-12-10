-- XMM AI accounts: server chats, 30-day auto delete, rate limits, bot cleanup.
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron;

create schema if not exists xmm_private;
revoke all on schema xmm_private from public, anon, authenticated;

create table if not exists xmm_private.secrets(k text primary key, v text not null);
insert into xmm_private.secrets values('pepper', encode(extensions.gen_random_bytes(32),'hex')),
  ('since', now()::text) on conflict do nothing;

create table if not exists xmm_private.attempts(
  key text primary key, n int not null default 0,
  window_start timestamptz not null default now(), locked_until timestamptz);

-- accounts that finished sign-up through the app (server only)
create table if not exists public.xmm_accounts(
  user_id uuid primary key references auth.users(id) on delete cascade,
  ip_hash text not null, created_at timestamptz not null default now());
create index if not exists xmm_accounts_ip on public.xmm_accounts(ip_hash, created_at);
alter table public.xmm_accounts enable row level security;
revoke all on public.xmm_accounts from anon, authenticated;
grant select, insert, delete on public.xmm_accounts to service_role;

create or replace function public.xmm_is_account() returns boolean language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.xmm_accounts where user_id = auth.uid()) $$;
revoke all on function public.xmm_is_account() from public, anon;
grant execute on function public.xmm_is_account() to authenticated;

create table if not exists public.xmm_chats(
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 40),
  data jsonb not null check (octet_length(data::text) < 1500000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(user_id, id));
create index if not exists xmm_chats_age on public.xmm_chats(created_at);

create or replace function public.xmm_chat_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := least(coalesce(new.created_at, now()), now());
    if (select count(*) from public.xmm_chats where user_id = new.user_id and id <> new.id) >= 200 then
      raise exception 'chat limit reached';
    end if;
  else
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists xmm_chat_stamp on public.xmm_chats;
create trigger xmm_chat_stamp before insert or update on public.xmm_chats for each row execute function public.xmm_chat_stamp();

alter table public.xmm_chats enable row level security;
revoke all on public.xmm_chats from anon, authenticated;
grant select, insert, update, delete on public.xmm_chats to authenticated;
drop policy if exists "xmm own chats" on public.xmm_chats;
create policy "xmm own chats" on public.xmm_chats for all to authenticated
  using (user_id = (select auth.uid()) and created_at > now() - interval '30 days')
  with check (user_id = (select auth.uid()) and created_at > now() - interval '30 days' and public.xmm_is_account());

-- returns 0 if the try is allowed, else seconds left on the lock. The p_max-th try starts the lock.
create or replace function public.xmm_hit(p_key text, p_max int, p_lock_seconds int) returns int
language plpgsql security definer set search_path = '' as $$
declare r xmm_private.attempts; span interval := make_interval(secs => p_lock_seconds);
begin
  insert into xmm_private.attempts(key) values(p_key) on conflict do nothing;
  select * into r from xmm_private.attempts where key = p_key for update;
  if r.locked_until > now() then return ceil(extract(epoch from r.locked_until - now())); end if;
  if r.locked_until is not null or r.window_start < now() - span then
    r.n := 0; r.window_start := now(); r.locked_until := null;
  end if;
  r.n := r.n + 1;
  if r.n >= p_max then r.locked_until := now() + span; end if;
  update xmm_private.attempts set n = r.n, window_start = r.window_start, locked_until = r.locked_until where key = p_key;
  return 0;
end $$;
create or replace function public.xmm_clear(p_key text) returns void language sql security definer set search_path = '' as
$$ delete from xmm_private.attempts where key = p_key $$;
create or replace function public.xmm_pepper() returns text language sql stable security definer set search_path = '' as
$$ select v from xmm_private.secrets where k = 'pepper' $$;
revoke all on function public.xmm_hit(text,int,int), public.xmm_clear(text), public.xmm_pepper() from public, anon, authenticated;
grant execute on function public.xmm_hit(text,int,int), public.xmm_clear(text), public.xmm_pepper() to service_role;

-- always on: no user setting can turn these off
select cron.schedule('xmm-chats-30d', '*/10 * * * *',
  $$delete from public.xmm_chats where created_at < now() - interval '30 days'$$);
-- bot / unfinished accounts: made after this migration, never finished app sign-up, older than 1 hour
select cron.schedule('xmm-bot-cleanup', '*/15 * * * *',
  $$delete from auth.users u where u.created_at > (select v::timestamptz from xmm_private.secrets where k='since')
    and u.created_at < now() - interval '1 hour'
    and not exists (select 1 from public.xmm_accounts a where a.user_id = u.id)$$);
select cron.schedule('xmm-attempts-cleanup', '17 * * * *',
  $$delete from xmm_private.attempts where window_start < now() - interval '2 days' and (locked_until is null or locked_until < now())$$);
