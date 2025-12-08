-- Clear all chat messages for launch
-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- Delete all messages
DELETE FROM messages;

-- Delete all online users
DELETE FROM online_users;

-- Optional: Reset sequences if you want to start fresh
-- (Not needed for UUID primary keys, but included for completeness)

