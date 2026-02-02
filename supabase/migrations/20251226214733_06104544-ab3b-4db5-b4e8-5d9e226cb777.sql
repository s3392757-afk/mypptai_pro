-- Enable realtime for profiles table
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- Set REPLICA IDENTITY FULL for complete row data on updates
ALTER TABLE public.profiles REPLICA IDENTITY FULL;