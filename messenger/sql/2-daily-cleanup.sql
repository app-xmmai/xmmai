-- Run AFTER 1-schema.sql. Needs the pg_cron extension (Database > Extensions > pg_cron, or the line below).
-- Every day at 03:00 UTC: deletes expired queue rows and all synced messages except the 10 newest per chat.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname='amrok-daily-purge';
select cron.schedule('amrok-daily-purge','0 3 * * *','select public.purge_old()');
