-- XMM AI memory: what the AI remembers about a user, kept with the account and synced across devices.
-- Unlike chats this is NOT deleted after 7 days. One row per user; the app does last-write-wins on the whole list.
create table if not exists public.xmm_memories(
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 100000),
  updated_at timestamptz not null default now());

create or replace function public.xmm_memory_stamp() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists xmm_memory_stamp on public.xmm_memories;
create trigger xmm_memory_stamp before insert or update on public.xmm_memories for each row execute function public.xmm_memory_stamp();

alter table public.xmm_memories enable row level security;
revoke all on public.xmm_memories from anon, authenticated;
grant select, insert, update, delete on public.xmm_memories to authenticated;
drop policy if exists "xmm own memories" on public.xmm_memories;
create policy "xmm own memories" on public.xmm_memories for all to authenticated
  using (user_id = (select auth.uid()) and public.xmm_is_account())
  with check (user_id = (select auth.uid()) and public.xmm_is_account());
