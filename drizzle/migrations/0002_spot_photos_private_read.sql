DROP POLICY IF EXISTS "Signed-in users can view spot photos" ON storage.objects;
CREATE POLICY "Signed-in users can view spot photos"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'spot-photos');