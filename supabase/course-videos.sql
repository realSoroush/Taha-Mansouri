begin;

-- Run course-purchases.sql first if public.course_orders does not already exist.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-videos', 'course-videos', false, null, array['video/mp4'])
on conflict (id) do update
set public = false, allowed_mime_types = excluded.allowed_mime_types;

-- Block direct access, even if another permissive Storage policy matches.
drop policy if exists course_videos_server_only on storage.objects;
create policy course_videos_server_only on storage.objects
as restrictive for all to anon, authenticated
using (bucket_id <> 'course-videos')
with check (bucket_id <> 'course-videos');

commit;
