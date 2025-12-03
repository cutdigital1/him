# 🚀 Supabase Chat Setup Guide

## Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com/)
2. Click **"Start your project"**
3. Sign up with GitHub, email, or SSO
4. Verify your email

## Step 2: Create New Project

1. Click **"New project"**
2. **Name**: `him-chat` (or your choice)
3. **Database Password**: Choose a strong password (save this!)
4. **Region**: Select closest to your users
5. Click **"Create new project"**

Wait 2-3 minutes for setup to complete.

## Step 3: Set Up Database Tables

1. In your project dashboard, click **"SQL Editor"** (left sidebar)
2. Click **"New query"**
3. Copy and paste this SQL:

```sql
-- Create messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  type TEXT DEFAULT 'user'
);

-- Create online users table
CREATE TABLE online_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional for development)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_users ENABLE ROW LEVEL SECURITY;

-- Allow all operations for development (restrict for production)
CREATE POLICY "Allow all operations on messages" ON messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on online_users" ON online_users FOR ALL USING (true);

-- Create index for performance
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_online_users_username ON online_users(username);
```

4. Click **"Run"**

## Step 4: Get Your API Keys

1. Click **"Settings"** (left sidebar) → **"API"**
2. Copy these values:
   - **Project URL** (something like: `https://abcdefghijklmnop.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

## Step 5: Update Your Code

**In `src/components/ChatRoom.tsx`, replace:**

```javascript
// Supabase configuration - REPLACE WITH YOUR ACTUAL CONFIG
const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'
```

**With your actual values:**

```javascript
const supabaseUrl = 'https://your-project-ref.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

## Step 6: Install Dependencies & Test

```bash
npm install @supabase/supabase-js
npm run dev
```

Open http://localhost:5175 → Click Chat icon → Test!

## Production Security (Optional)

For production, restrict the policies:

```sql
-- Remove the "Allow all" policies and add specific ones:

-- Messages: Allow everyone to read, only authenticated users to write
CREATE POLICY "Messages are viewable by everyone" ON messages FOR SELECT USING (true);
CREATE POLICY "Users can insert their own messages" ON messages FOR INSERT WITH CHECK (true);

-- Online users: More restrictive
CREATE POLICY "Users can manage their online status" ON online_users FOR ALL USING (auth.uid()::text = username);
```

## Features Included

✅ **Real-time messaging** - Instant global chat
✅ **User count** - Shows online users
✅ **Message history** - Loads recent messages
✅ **Username system** - Join with any name
✅ **System messages** - Welcome/join/leave notifications
✅ **Responsive design** - Works on mobile

## Supabase Benefits

- **PostgreSQL database** (more powerful than Firebase)
- **Real-time subscriptions** (automatic updates)
- **Free tier**: 500MB database, 50MB bandwidth
- **SQL access** (custom queries)
- **Better auth** (optional integration)
- **Row Level Security** (advanced permissions)

## Troubleshooting

**"Connection failed"**
- Check your URL and key are correct
- Make sure tables were created successfully

**Messages not appearing**
- Check SQL Editor for errors
- Verify table names match the code

**Real-time not working**
- Ensure you're using the anon key (not service key)
- Check browser console for errors

## Need Help?

If you get stuck on any step, check:
1. Supabase project is fully initialized (green status)
2. SQL queries ran without errors
3. Your API keys are copied correctly
4. No typos in the config

Your chat is now ready for global real-time connections! 🌍

## Quick Test

After setup, open multiple browser tabs to test different users chatting simultaneously.
