-- Public developer API: keys (stored only as SHA-256) and a request log. No direct table access.
create table if not exists public.xmm_api_keys(id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade, name text not null, hint text not null,
  hash text not null unique, created_at timestamptz not null default now(), revoked_at timestamptz);
create table if not exists public.xmm_api_log(id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade, key_id uuid not null references public.xmm_api_keys(id) on delete cascade,
  model text not null, endpoint int not null, status int not null default 0, ms int not null default 0, created_at timestamptz not null default now());
create index if not exists xmm_api_log_user on public.xmm_api_log(user_id, created_at desc);
alter table public.xmm_api_keys enable row level security;
alter table public.xmm_api_log enable row level security;
revoke all on public.xmm_api_keys, public.xmm_api_log from anon, authenticated;

create or replace function public.xmm_api_create(p_name text) returns text language plpgsql security definer set search_path = '' as $$
declare k text := 'xmmAPI-' || upper(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));
begin
  if auth.uid() is null or not public.xmm_is_account() then raise exception 'login_required'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if (select count(*) from public.xmm_api_keys where user_id = auth.uid() and revoked_at is null) >= 5 then raise exception 'too_many_keys'; end if;
  insert into public.xmm_api_keys(user_id, name, hint, hash) values (auth.uid(), left(coalesce(nullif(trim(p_name), ''), 'My key'), 40),
    left(k, 11) || '…' || right(k, 4), encode(sha256(convert_to(k, 'UTF8')), 'hex'));
  return k;
end $$;

create or replace function public.xmm_api_revoke(p_id uuid) returns void language sql security definer set search_path = '' as
$$ update public.xmm_api_keys set revoked_at = now() where id = p_id and user_id = auth.uid() $$;

-- called by the endpoint: checks the key and the limits (20 a minute, 500 a day per account), then logs the request
create or replace function public.xmm_api_start(p_key text, p_model text, p_endpoint int) returns bigint language plpgsql security definer set search_path = '' as $$
declare k public.xmm_api_keys; n bigint;
begin
  select * into k from public.xmm_api_keys where hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') and revoked_at is null;
  if not found then raise exception 'bad_key'; end if;
  perform pg_advisory_xact_lock(hashtext(k.user_id::text));
  if (select count(*) from public.xmm_api_log where user_id = k.user_id and created_at > now() - interval '1 minute') >= 20
     or (select count(*) from public.xmm_api_log where user_id = k.user_id and created_at > now() - interval '1 day') >= 500
  then raise exception 'rate_limit'; end if;
  insert into public.xmm_api_log(user_id, key_id, model, endpoint) values (k.user_id, k.id, left(p_model, 60), p_endpoint) returning id into n;
  return n;
end $$;

create or replace function public.xmm_api_finish(p_id bigint, p_key text, p_status int, p_ms int) returns void language sql security definer set search_path = '' as $$
  update public.xmm_api_log l set status = p_status, ms = p_ms from public.xmm_api_keys k
  where l.id = p_id and l.status = 0 and k.id = l.key_id and k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') $$;

create or replace function public.xmm_api_dash() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'keys', (select coalesce(json_agg(x), '[]') from (select id, name, hint, created_at from public.xmm_api_keys where user_id = auth.uid() and revoked_at is null order by created_at desc) x),
    'total', (select count(*) from public.xmm_api_log where user_id = auth.uid()),
    'today', (select count(*) from public.xmm_api_log where user_id = auth.uid() and created_at > now() - interval '1 day'),
    'models', (select coalesce(json_agg(x), '[]') from (select model, count(*) n from public.xmm_api_log where user_id = auth.uid() group by model order by n desc) x),
    'recent', (select coalesce(json_agg(x), '[]') from (select model, endpoint, status, ms, created_at from public.xmm_api_log where user_id = auth.uid() order by created_at desc limit 50) x)) $$;

revoke all on function public.xmm_api_create(text), public.xmm_api_revoke(uuid), public.xmm_api_dash(), public.xmm_api_start(text,text,int), public.xmm_api_finish(bigint,text,int,int) from public, anon, authenticated;
grant execute on function public.xmm_api_create(text), public.xmm_api_revoke(uuid), public.xmm_api_dash() to authenticated;
grant execute on function public.xmm_api_start(text,text,int), public.xmm_api_finish(bigint,text,int,int) to anon;
