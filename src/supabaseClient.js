import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://oeabzebfokxvvufpuubk.supabase.co';
const supabasePublishableKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lYWJ6ZWJmb2t4dnZ1ZnB1dWJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTc1NDUsImV4cCI6MjA3ODUzMzU0NX0.W64CEraNiYDEM9YtoEM6kS63_x-czg9iopk4Q-n6K6g';

export const supabase = createClient(supabaseUrl, supabasePublishableKey)