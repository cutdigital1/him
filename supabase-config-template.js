// Supabase Configuration Template
// Replace the config in src/components/ChatRoom.tsx with your actual values

const supabaseUrl = 'https://your-project-ref.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InByb2plY3RfcmVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NDU4MzM5ODEsImV4cCI6MTk2MTQwOTk4MX0.example_key'

// How to get these values:
// 1. Go to https://supabase.com/dashboard
// 2. Select your project
// 3. Go to Settings → API
// 4. Copy "Project URL" and "anon/public" key
// 5. Replace the template values above

// SQL to run in Supabase SQL Editor:
/*
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  type TEXT DEFAULT 'user'
);

CREATE TABLE online_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on messages" ON messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on online_users" ON online_users FOR ALL USING (true);

CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_online_users_username ON online_users(username);
*/
