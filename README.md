# HIM Project 🚀

A futuristic React application with real-time chat, featuring a liquid wave background, app dock, and immersive user experience.

![HIM Project](https://img.shields.io/badge/React-18.2.0-blue) ![Supabase](https://img.shields.io/badge/Supabase-Real--time-green) ![Netlify](https://img.shields.io/badge/Netlify-Deployed-00C58E)

## ✨ Features

- **Futuristic UI**: Liquid wave background with green glow effects
- **Real-time Chat**: Global chat room powered by Supabase
- **App Dock**: Interactive dock with external links
- **Responsive Design**: Works on desktop and mobile
- **TypeScript**: Fully typed for better development experience
- **Vite**: Lightning-fast development and builds

## 🚀 Live Demo

Visit the live site: [Your Domain Here]

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Animations**: Framer Motion
- **3D Graphics**: Three.js
- **Real-time**: Supabase (PostgreSQL + Realtime)
- **Styling**: CSS with glassmorphism effects
- **Deployment**: Netlify

## 📋 Prerequisites

- Node.js 18+
- Git
- Supabase account

## 🔧 Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/cutdigital1/him.git
cd him
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Supabase
Follow the detailed instructions in `SUPABASE_SETUP_README.md`

### 4. Configure environment variables
Create a `.env.local` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Start development server
```bash
npm run dev
```

## 🎯 Usage

1. **Navigate the Site**: Explore the futuristic interface
2. **Join the Chat**: Click the chat icon to enter the real-time chat room
3. **Use the Dock**: Access external links via the app dock
4. **Experience**: Enjoy the immersive HIM experience

## 🏗️ Project Structure

```
him/
├── src/
│   ├── components/
│   │   ├── AppDock.tsx          # Interactive app dock
│   │   ├── ChatRoom.tsx         # Real-time chat component
│   │   ├── FloatingSilhouette.tsx # Main character animation
│   │   ├── LiquidWaveBackground.tsx # Animated background
│   │   └── ...
│   ├── App.tsx                  # Main application
│   └── main.tsx                 # Entry point
├── public/
│   └── elements/                # Assets and icons
├── server/                      # Optional Node.js server (not needed with Supabase)
└── docs/                        # Setup guides
```

## 🚀 Deployment

### Netlify (Recommended)
1. Connect your GitHub repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard
5. Connect your custom domain

### Manual Build
```bash
npm run build
npm run preview
```

## 📚 Documentation

- [Supabase Setup Guide](./SUPABASE_SETUP_README.md)
- [Firebase Setup Guide](./FIREBASE_SETUP_README.md)
- [Chat Setup Guide](./CHAT_SETUP_README.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 🙏 Acknowledgments

- Built with love for the HIM community
- Powered by Supabase for real-time features
- Deployed on Netlify for global reach

---

**"Become HIM."** - Channel your inner potential 🌟
