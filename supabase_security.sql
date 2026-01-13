-- Enable Row Level Security (RLS) on the complaints table
alter table "public"."complaints" enable row level security;

-- Policy: Allow authenticated users to insert their own complaints
-- This ensures that a user can only insert a record where the user_id matches their own auth.uid()
create policy "Enable insert for authenticated users only"
on "public"."complaints"
as permissive
for insert
to authenticated
with check (auth.uid() = user_id);

-- Policy: Allow users to view their own complaints
-- This ensures users can only see complaints that belong to them
create policy "Enable select for users based on user_id"
on "public"."complaints"
as permissive
for select
to authenticated
using (auth.uid() = user_id);

-- Note: The `auth.uid()` function is provided by Supabase Auth and returns the ID of the currently logged-in user.
-- These policies prevent unauthorized users (anon role) from inserting or viewing data.
