-- 6000 tokens a minute for each API key (prompt + reply). The reply size is reserved up front, then corrected.
alter table public.xmm_api_log add column if not exists tokens int not null default 0, add column if not exists in_tokens int not null default 0;
drop function if exists public.xmm_api_start(text,text,int);
drop function if exists public.xmm_api_finish(bigint,text,int,int);

create or replace function public.xmm_api_start(p_key text, p_model text, p_endpoint int, p_in int, p_want int) returns json language plpgsql security definer set search_path = '' as $$
declare k public.xmm_api_keys; n bigint; used bigint; room bigint; v_in int := greatest(coalesce(p_in, 0), 1);
begin
  select * into k from public.xmm_api_keys where hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') and revoked_at is null;
  if not found then raise exception 'bad_key'; end if;
  perform pg_advisory_xact_lock(hashtext(k.user_id::text));
  if (select count(*) from public.xmm_api_log where user_id = k.user_id and created_at > now() - interval '1 minute') >= 20
     or (select count(*) from public.xmm_api_log where user_id = k.user_id and created_at > now() - interval '1 day') >= 500
  then raise exception 'rate_limit'; end if;
  select coalesce(sum(tokens), 0) into used from public.xmm_api_log where key_id = k.id and created_at > now() - interval '1 minute';
  room := least(6000 - used - v_in, greatest(coalesce(p_want, 1024), 16));
  if room < 16 then raise exception 'token_limit'; end if;
  insert into public.xmm_api_log(user_id, key_id, model, endpoint, tokens, in_tokens) values (k.user_id, k.id, left(p_model, 60), p_endpoint, v_in + room, v_in) returning id into n;
  return json_build_object('id', n, 'max', room);
end $$;

create or replace function public.xmm_api_finish(p_id bigint, p_key text, p_status int, p_ms int, p_tokens int) returns void language sql security definer set search_path = '' as $$
  update public.xmm_api_log l set status = p_status, ms = p_ms, tokens = greatest(coalesce(p_tokens, l.tokens), l.in_tokens) from public.xmm_api_keys k
  where l.id = p_id and l.status = 0 and k.id = l.key_id and k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') $$;

revoke all on function public.xmm_api_start(text,text,int,int,int), public.xmm_api_finish(bigint,text,int,int,int) from public, anon, authenticated;
grant execute on function public.xmm_api_start(text,text,int,int,int), public.xmm_api_finish(bigint,text,int,int,int) to anon;
