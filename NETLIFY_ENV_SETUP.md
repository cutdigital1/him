# Netlify Environment Variables Setup

To make your chat work on the live site, add these environment variables in Netlify:

## Steps:

1. Go to your Netlify dashboard
2. Select your site
3. Go to **Site settings** → **Environment variables**
4. Click **Add variable** and add these two:

### Variable 1:
- **Key**: `VITE_SUPABASE_URL`
- **Value**: `https://gtzpiykcjjwafdfwmrij.supabase.co`

### Variable 2:
- **Key**: `VITE_SUPABASE_ANON_KEY`
- **Value**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0enBpeWtjamp3YWZkZndtcmlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMTQ1NzUsImV4cCI6MjA4MDc5MDU3NX0.3y1fUm9ZCY67YhHLVVuqKOOmZDb5EMWv7qtdjI2qTFo`

5. Click **Save**
6. **Redeploy** your site (or trigger a new deploy)

After this, your chat will work on the live site! 🚀

