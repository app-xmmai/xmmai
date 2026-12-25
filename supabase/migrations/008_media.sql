-- XMM AI: public media bucket for synced generated videos
insert into storage.buckets (id, name, public)
values ('xmm-media', 'xmm-media', true)
on conflict (id) do update set public = true;

drop policy if exists "xmm media read" on storage.objects;
create policy "xmm media read" on storage.objects for select
  using (bucket_id = 'xmm-media');

drop policy if exists "xmm media insert own" on storage.objects;
create policy "xmm media insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'xmm-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "xmm media update own" on storage.objects;
create policy "xmm media update own" on storage.objects for update to authenticated
  using (bucket_id = 'xmm-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "xmm media delete own" on storage.objects;
create policy "xmm media delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'xmm-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
