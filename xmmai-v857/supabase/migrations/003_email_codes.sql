-- v775: email-code accounts. Old username accounts (@u.xmm-ai.com) must migrate to a real email.
-- Grace period before un-migrated username accounts are deleted (and their chats, by cascade).
-- Change it any time:  update xmm_private.secrets set v = '2027-01-31T00:00:00Z' where k = 'legacy_deadline';
insert into xmm_private.secrets values ('legacy_deadline', (now() + interval '30 days')::text)
  on conflict (k) do nothing;

select cron.schedule('xmm-legacy-username-cleanup', '7 * * * *',
  $$delete from auth.users u
    where u.email like '%@u.xmm-ai.com'
      and now() > (select v::timestamptz from xmm_private.secrets where k = 'legacy_deadline')$$);
