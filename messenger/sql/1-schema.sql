-- AMROK Messenger setup for your EXISTING Supabase project. Safe to run more than once.
create table if not exists profiles(id uuid primary key references auth.users on delete cascade,
 username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
 display_name text not null, avatar_url text, bio text default '',
 created_at timestamptz default now(), last_seen timestamptz default now());
alter table profiles add column if not exists public_key text;
alter table profiles add column if not exists verified boolean not null default false;
alter table profiles add column if not exists is_owner boolean not null default false;
alter table profiles drop constraint if exists avatar_size;
alter table profiles add constraint avatar_size check (avatar_url is null or length(avatar_url)<30000);
create index if not exists profiles_display_idx on profiles(lower(display_name));
create table if not exists contacts(owner uuid references profiles on delete cascade, contact uuid references profiles on delete cascade,
 created_at timestamptz default now(), primary key(owner,contact), check(owner<>contact));
create table if not exists blocked_users(blocker uuid references profiles on delete cascade, blocked uuid references profiles on delete cascade,
 created_at timestamptz default now(), primary key(blocker,blocked));
create table if not exists user_settings(user_id uuid primary key references profiles on delete cascade,
 show_online boolean default true, theme text default 'light', notifications boolean default true);
-- Your encryption key, locked with your password, so you can log in on other devices. Only you can read it.
create table if not exists key_vault(user_id uuid primary key references profiles on delete cascade, blob jsonb not null check(pg_column_size(blob)<4000), updated_at timestamptz default now());

create table if not exists groups(id uuid primary key default gen_random_uuid(), kind text not null check(kind in('group','channel')),
 name text not null check(char_length(name) between 1 and 60), description text default '' check(char_length(description)<=300),
 is_public boolean not null default false, members_can_post boolean not null default true,
 invite_code text unique not null default substr(replace(gen_random_uuid()::text,'-',''),1,12),
 avatar_url text check(avatar_url is null or length(avatar_url)<30000),
 owner uuid not null references profiles on delete cascade, created_at timestamptz default now());
create table if not exists group_members(group_id uuid references groups on delete cascade, user_id uuid references profiles on delete cascade,
 role text not null default 'member' check(role in('owner','admin','member')), joined_at timestamptz default now(), primary key(group_id,user_id));
create index if not exists gm_user_idx on group_members(user_id);

-- Short-lived delivery queue (deleted when collected, expires after 3 days).
create table if not exists delivery_queue(id bigint generated always as identity primary key,
 sender uuid not null references profiles on delete cascade, recipient uuid not null references profiles on delete cascade,
 payload jsonb not null, created_at timestamptz default now(), expires_at timestamptz default now()+interval '3 days');
alter table delivery_queue add column if not exists gid uuid references groups(id) on delete cascade;
alter table delivery_queue alter column expires_at set default now()+interval '3 days';
alter table delivery_queue drop constraint if exists delivery_queue_payload_check;
alter table delivery_queue drop constraint if exists payload_size;
alter table delivery_queue add constraint payload_size check (pg_column_size(payload)<400000);
create index if not exists dq_recipient_idx on delivery_queue(recipient, id);
create index if not exists dq_expires_idx on delivery_queue(expires_at);

-- Cross-device sync: encrypted copies of the 10 most recent messages per chat. Text only, no files.
create table if not exists synced_messages(owner uuid not null references profiles on delete cascade, chat text not null, msg_id text not null,
 ts bigint not null, blob jsonb not null, primary key(owner,msg_id));
alter table synced_messages drop constraint if exists blob_size;
alter table synced_messages add constraint blob_size check (pg_column_size(blob)<12000);
create index if not exists sm_chat_idx on synced_messages(owner,chat,ts desc);

create or replace function is_member(g uuid,u uuid) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from group_members where group_id=g and user_id=u) $$;
create or replace function is_admin(g uuid) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from group_members where group_id=g and user_id=auth.uid() and role in('owner','admin')) $$;
create or replace function can_post(g uuid) returns boolean language sql security definer stable set search_path=public as $$
 select exists(select 1 from group_members m join groups x on x.id=m.group_id where m.group_id=g and m.user_id=auth.uid() and (m.role in('owner','admin') or (x.kind='group' and x.members_can_post))) $$;
create or replace function is_blocked(by uuid,who uuid) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from blocked_users where blocker=by and blocked=who) $$;

alter table profiles enable row level security; alter table contacts enable row level security; alter table blocked_users enable row level security;
alter table user_settings enable row level security; alter table key_vault enable row level security; alter table groups enable row level security;
alter table group_members enable row level security; alter table delivery_queue enable row level security; alter table synced_messages enable row level security;

drop policy if exists "read profiles" on profiles; create policy "read profiles" on profiles for select to authenticated using (true);
drop policy if exists "update own profile" on profiles; create policy "update own profile" on profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
-- Users can NOT change username, verified or is_owner.
revoke update on profiles from authenticated, anon;
grant update(display_name,avatar_url,bio,last_seen,public_key) on profiles to authenticated;
drop policy if exists "own contacts" on contacts; create policy "own contacts" on contacts for all to authenticated using (owner=auth.uid()) with check (owner=auth.uid());
drop policy if exists "own blocks" on blocked_users; create policy "own blocks" on blocked_users for all to authenticated using (blocker=auth.uid()) with check (blocker=auth.uid());
drop policy if exists "own settings" on user_settings; create policy "own settings" on user_settings for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists "own vault" on key_vault; create policy "own vault" on key_vault for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists "own synced" on synced_messages; create policy "own synced" on synced_messages for all to authenticated using (owner=auth.uid()) with check (owner=auth.uid());

drop policy if exists "see groups" on groups; create policy "see groups" on groups for select to authenticated using (is_public or is_member(id,auth.uid()));
drop policy if exists "create groups" on groups; create policy "create groups" on groups for insert to authenticated with check (owner=auth.uid());
drop policy if exists "admins edit groups" on groups; create policy "admins edit groups" on groups for update to authenticated using (is_admin(id)) with check (is_admin(id));
drop policy if exists "owner deletes group" on groups; create policy "owner deletes group" on groups for delete to authenticated using (owner=auth.uid());
revoke update on groups from authenticated, anon;
grant update(name,description,is_public,members_can_post,avatar_url) on groups to authenticated;
drop policy if exists "see members" on group_members; create policy "see members" on group_members for select to authenticated using (is_member(group_id,auth.uid()));
drop policy if exists "leave or remove" on group_members; create policy "leave or remove" on group_members for delete to authenticated
 using ((user_id=auth.uid() and role<>'owner') or (is_admin(group_id) and role<>'owner'));
drop policy if exists "owner sets roles" on group_members; create policy "owner sets roles" on group_members for update to authenticated
 using (role<>'owner' and exists(select 1 from groups g where g.id=group_id and g.owner=auth.uid())) with check (role in('admin','member'));
revoke update on group_members from authenticated, anon;
grant update(role) on group_members to authenticated;

drop policy if exists "send if not blocked" on delivery_queue; drop policy if exists "send" on delivery_queue;
create policy "send" on delivery_queue for insert to authenticated with check (sender=auth.uid() and (
 (gid is null and not is_blocked(recipient,sender)) or (gid is not null and can_post(gid) and is_member(gid,recipient))));
drop policy if exists "recipient reads" on delivery_queue; create policy "recipient reads" on delivery_queue for select to authenticated using (recipient=auth.uid() and expires_at>now());
drop policy if exists "recipient deletes" on delivery_queue; create policy "recipient deletes" on delivery_queue for delete to authenticated using (recipient=auth.uid());

create or replace function group_created() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into group_members(group_id,user_id,role) values(new.id,new.owner,'owner'); return new; end $$;
drop trigger if exists on_group_created on groups;
create trigger on_group_created after insert on groups for each row execute function group_created();

create or replace function join_public(g uuid) returns void language plpgsql security definer set search_path=public as $$
begin if not exists(select 1 from groups where id=g and is_public) then raise exception 'Not a public group'; end if;
 if (select count(*) from group_members where group_id=g)>=200 then raise exception 'This group is full (200 members)'; end if;
 insert into group_members(group_id,user_id) values(g,auth.uid()) on conflict do nothing; end $$;
create or replace function join_by_code(c text) returns uuid language plpgsql security definer set search_path=public as $$
declare gid uuid; begin select id into gid from groups where invite_code=c; if gid is null then raise exception 'Invalid invite code'; end if;
 if (select count(*) from group_members where group_id=gid)>=200 then raise exception 'This group is full (200 members)'; end if;
 insert into group_members(group_id,user_id) values(gid,auth.uid()) on conflict do nothing; return gid; end $$;
create or replace function add_member(g uuid,u uuid) returns void language plpgsql security definer set search_path=public as $$
begin if not is_admin(g) then raise exception 'Admins only'; end if;
 if (select count(*) from group_members where group_id=g)>=200 then raise exception 'This group is full (200 members)'; end if;
 insert into group_members(group_id,user_id) values(g,u) on conflict do nothing; end $$;
create or replace function new_invite(g uuid) returns text language plpgsql security definer set search_path=public as $$
declare c text; begin if not is_admin(g) then raise exception 'Admins only'; end if;
 update groups set invite_code=substr(replace(gen_random_uuid()::text,'-',''),1,12) where id=g returning invite_code into c; return c; end $$;

-- Keeps only the 10 newest synced messages per chat, every time one is added.
create or replace function trim_synced() returns trigger language plpgsql security definer set search_path=public as $$
begin delete from synced_messages where owner=new.owner and chat=new.chat and msg_id in
 (select msg_id from synced_messages where owner=new.owner and chat=new.chat order by ts desc offset 10); return null; end $$;
drop trigger if exists trim_synced_t on synced_messages;
create trigger trim_synced_t after insert on synced_messages for each row execute function trim_synced();

-- New accounts: profile + settings. The username "xmm" gets the blue check and owner check.
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into profiles(id,username,display_name,verified,is_owner) values(new.id, lower(new.raw_user_meta_data->>'username'),
  coalesce(nullif(new.raw_user_meta_data->>'display_name',''), new.raw_user_meta_data->>'username'),
  lower(new.raw_user_meta_data->>'username')='xmm', lower(new.raw_user_meta_data->>'username')='xmm');
 insert into user_settings(user_id) values(new.id); return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
update profiles set verified=true, is_owner=true where username='xmm';

create or replace function purge_old() returns void language sql security definer set search_path=public as $$
 delete from delivery_queue where expires_at<now();
 delete from synced_messages s using (select owner,msg_id,row_number() over(partition by owner,chat order by ts desc) rn from synced_messages) r
  where s.owner=r.owner and s.msg_id=r.msg_id and r.rn>10;
$$;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
revoke execute on function purge_old() from authenticated;

do $$ begin alter publication supabase_realtime add table delivery_queue; exception when duplicate_object then null; end $$;
