begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('am-site-media','am-site-media',true,3145728,array['image/jpeg']) on conflict(id) do nothing;
do $$ begin
 if not exists(select from storage.buckets where id='am-site-media' and public and file_size_limit=3145728 and allowed_mime_types=array['image/jpeg']::text[]) then
 raise exception 'Check existing am-site-media bucket';end if;
end $$;
-- Guard against permissive policies on other buckets.
drop policy if exists am_media_block_insert on storage.objects;
create policy am_media_block_insert on storage.objects as restrictive for insert to anon,authenticated with check(bucket_id<>'am-site-media');
drop policy if exists am_media_block_update on storage.objects;
create policy am_media_block_update on storage.objects as restrictive for update to anon,authenticated using(bucket_id<>'am-site-media') with check(bucket_id<>'am-site-media');
drop policy if exists am_media_block_delete on storage.objects;
create policy am_media_block_delete on storage.objects as restrictive for delete to anon,authenticated using(bucket_id<>'am-site-media');
commit;
