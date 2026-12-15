DROP POLICY IF EXISTS "Signed-in users can view spot photos" ON storage.objects;

CREATE POLICY "Signed-in users can view published or own spot photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'spot-photos'
  AND (
    (storage.foldername(name))[1] = (SELECT auth.uid())::text
    OR EXISTS (
      SELECT 1
      FROM public.spot_photos p
      WHERE p.user_id::text = (storage.foldername(objects.name))[1]
        AND (
          p.photo_url = objects.name
          OR right(p.photo_url, length(objects.name) + 13) = '/spot-photos/' || objects.name
        )
    )
  )
);