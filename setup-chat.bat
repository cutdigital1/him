@echo off
echo 🚀 Setting up HIM Chat with Supabase...
echo.

echo 📋 IMPORTANT: You need to set up Supabase first!
echo.
echo 1. Go to https://supabase.com/
echo 2. Create a new project called "him-chat"
echo 3. Wait for project setup (2-3 minutes)
echo 4. Go to SQL Editor and run the setup queries
echo 5. Copy your Project URL and anon key to src/components/ChatRoom.tsx
echo.
echo 📖 See SUPABASE_SETUP_README.md for detailed instructions
echo.
echo Press any key when you've set up Supabase...
pause >nul

echo.
echo 📦 Installing Supabase dependencies...
npm install @supabase/supabase-js

echo.
echo ✨ Supabase setup complete!
echo.
echo 📋 Next steps:
echo 1. Update Supabase config in src/components/ChatRoom.tsx
echo 2. Start your React app: npm run dev
echo 3. Open http://localhost:5175 (or your Vite port)
echo 4. Click the Chat icon to test real-time messaging
echo.
echo 🚀 Your chat will now work globally with Supabase!
echo.
pause
