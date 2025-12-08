import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LiquidWaveBackground from './components/LiquidWaveBackground'
import FloatingSilhouette from './components/FloatingSilhouette'
import AppDock from './components/AppDock'
import FloatingText from './components/FloatingText'
import LoadingScreen from './components/LoadingScreen'
import TypingText from './components/TypingText'
import ChatRoom from './components/ChatRoom'
import ArtTicker from './components/ArtTicker'
import AmbientParticles from './components/AmbientParticles'
import './App.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isChatOpen, setIsChatOpen] = useState(true)

  const handleLoadingComplete = () => {
    setIsLoading(false)
  }

  const handleChatToggle = () => {
    setIsChatOpen(!isChatOpen)
  }

  const handleChatClose = () => {
    setIsChatOpen(false)
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading ? (
          <LoadingScreen key="loading" onLoadingComplete={handleLoadingComplete} />
        ) : (
          <motion.div
            key="app"
            className="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            <LiquidWaveBackground />
            <AmbientParticles />
            <div className="content">
              <div className="hero-section">
                <FloatingText />
                <div className="hero-content">
                  <AppDock />
                  <FloatingSilhouette />
                  <ChatRoom isOpen={isChatOpen} onClose={handleChatClose} />
                </div>
              </div>

              <div className="typing-section">
                <TypingText text="become HIM." className="typing-text" />
              </div>

              <div className="ticker-section">
                <ArtTicker />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default App
