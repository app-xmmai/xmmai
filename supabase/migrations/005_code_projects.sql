-- Code Mode projects (files + threads), synced per account. Run once in the Supabase SQL editor.
create table if not exists public.xmm_projects(
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 40),
  data jsonb not null check (octet_length(data::text) < 1500000),
  updated_at timestamptz not null default now(),
  primary key(user_id, id));

create or replace function public.xmm_project_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.xmm_projects where user_id = new.user_id and id <> new.id) >= 50 then
    raise exception 'project limit reached';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists xmm_project_stamp on public.xmm_projects;
create trigger xmm_project_stamp before insert or update on public.xmm_projects for each row execute function public.xmm_project_stamp();

alter table public.xmm_projects enable row level security;
revoke all on public.xmm_projects from anon, authenticated;
grant select, insert, update, delete on public.xmm_projects to authenticated;
drop policy if exists "xmm own projects" on public.xmm_projects;
create policy "xmm own projects" on public.xmm_projects for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.xmm_is_account());
