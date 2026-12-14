-- Shared / team chats (applied to the live project as "xmm_shared_chats").
-- Anyone who has the 10 character id can read and add messages, only through these two functions.
create table public.xmm_shared (
  id text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  title text not null default 'Shared chat',
  messages jsonb not null default '[]'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.xmm_shared enable row level security;
revoke all on public.xmm_shared from anon, authenticated;
create function public.xmm_share_get(p_id text, p_rev bigint default 0)
returns jsonb language sql security definer set search_path = '' as $$
  select case when s.rev = p_rev then jsonb_build_object('rev', s.rev)
         else jsonb_build_object('rev', s.rev, 'title', s.title, 'messages', s.messages) end
  from public.xmm_shared s where s.id = p_id;
$$;
create function public.xmm_share_put(p_id text, p_title text, p_messages jsonb)
returns bigint language plpgsql security definer set search_path = '' as $$
declare cur jsonb; m jsonb; i int; r bigint;
begin
  if p_id !~ '^[A-Za-z0-9]{10}$' or jsonb_typeof(p_messages) <> 'array' then raise exception 'bad request'; end if;
  if octet_length(p_messages::text) > 1500000 then raise exception 'too large'; end if;
  insert into public.xmm_shared (id, title) values (p_id, left(coalesce(nullif(p_title,''),'Shared chat'),120))
    on conflict (id) do nothing;
  select messages into cur from public.xmm_shared where id = p_id for update;
  for m in select * from jsonb_array_elements(p_messages) loop
    if coalesce(m->>'id','') = '' then continue; end if;
    select (t.ord - 1)::int into i from jsonb_array_elements(cur) with ordinality t(v, ord) where t.v->>'id' = m->>'id' limit 1;
    if i is null then cur := cur || jsonb_build_array(m); else cur := jsonb_set(cur, array[i::text], m); end if;
  end loop;
  if octet_length(cur::text) > 4000000 then raise exception 'chat is full'; end if;
  update public.xmm_shared set messages = cur, rev = rev + 1, updated_at = now() where id = p_id returning rev into r;
  return r;
end $$;
revoke all on function public.xmm_share_get(text,bigint), public.xmm_share_put(text,text,jsonb) from public;
grant execute on function public.xmm_share_get(text,bigint), public.xmm_share_put(text,text,jsonb) to anon, authenticated;
