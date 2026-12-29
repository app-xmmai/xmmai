-- Public total of XMM AI accounts, shown on the landing page. Returns a number only, never account data.
create or replace function public.xmm_user_count() returns bigint language sql stable security definer set search_path = '' as $$ select count(*) from public.xmm_accounts $$;
revoke all on function public.xmm_user_count() from public;
grant execute on function public.xmm_user_count() to anon, authenticated;
