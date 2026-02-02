-- Create storage bucket for slide images
INSERT INTO storage.buckets (id, name, public)
VALUES ('slide-images', 'slide-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload slide images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'slide-images');

-- Allow anyone to view slide images (public bucket)
CREATE POLICY "Anyone can view slide images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'slide-images');

-- Allow users to delete their own uploaded images
CREATE POLICY "Users can delete their own slide images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'slide-images' AND auth.uid()::text = (storage.foldername(name))[1]);