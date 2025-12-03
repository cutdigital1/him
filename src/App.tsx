import React, { useState } from 'react'
import LiquidWaveBackground from './components/LiquidWaveBackground'
import FloatingSilhouette from './components/FloatingSilhouette'
import AppDock from './components/AppDock'
import FloatingText from './components/FloatingText'
import LoadingScreen from './components/LoadingScreen'
import TypingText from './components/TypingText'
import ChatRoom from './components/ChatRoom'
import './App.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isChatOpen, setIsChatOpen] = useState(false)

  const handleLoadingComplete = () => {
    setIsLoading(false)
  }

  const handleChatOpen = () => {
    setIsChatOpen(true)
  }

  const handleChatClose = () => {
    setIsChatOpen(false)
  }

  return (
    <>
      {isLoading ? (
        <LoadingScreen onLoadingComplete={handleLoadingComplete} />
      ) : (
        <div className="app">
          <LiquidWaveBackground />
          <AppDock onChatOpen={handleChatOpen} />
          <div className="content">
            <div className="hero-section">
              <FloatingText />
              <FloatingSilhouette />
            </div>

            <div className="typing-section">
              <TypingText text="become HIM." className="typing-text" />
            </div>

            <div className="grid-section">
              <div className="art-grid">
                <div className="art-square"></div>
                <div className="art-square"></div>
                <div className="art-square"></div>
                <div className="art-square"></div>
                <div className="art-square"></div>
                <div className="art-square"></div>
              </div>
            </div>
          </div>
          <ChatRoom isOpen={isChatOpen} onClose={handleChatClose} />
        </div>
      )}
    </>
  )
}

export default App
