-- Chats live 7 days. Always on: no user setting can change this.
drop policy if exists "xmm own chats" on public.xmm_chats;
create policy "xmm own chats" on public.xmm_chats for all to authenticated
  using (user_id = (select auth.uid()) and created_at > now() - interval '7 days')
  with check (user_id = (select auth.uid()) and created_at > now() - interval '7 days' and public.xmm_is_account());
select cron.unschedule('xmm-chats-30d') where exists (select 1 from cron.job where jobname = 'xmm-chats-30d');
select cron.schedule('xmm-chats-7d', '*/10 * * * *',
  $$delete from public.xmm_chats where created_at < now() - interval '7 days'$$);
-- remove anything already older than 7 days right now
delete from public.xmm_chats where created_at < now() - interval '7 days';
