import React, { useState, useEffect } from 'react'
import './LoadingScreen.css'

interface LoadingScreenProps {
  onLoadingComplete: () => void
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0)
  const [ellipses, setEllipses] = useState('')

  useEffect(() => {
    // Animate ellipses
    const ellipsesInterval = setInterval(() => {
      setEllipses(prev => {
        if (prev === '...') return ''
        return prev + '.'
      })
    }, 500)

    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          clearInterval(ellipsesInterval)
          setTimeout(onLoadingComplete, 500) // Small delay before transitioning
          return 100
        }
        // Variable speed - slower at start and end, faster in middle
        const increment = prev < 20 ? 2 : prev > 80 ? 1 : 3
        return Math.min(prev + increment, 100)
      })
    }, 50)

    return () => {
      clearInterval(progressInterval)
      clearInterval(ellipsesInterval)
    }
  }, [onLoadingComplete])

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <h1 className="loading-title">
          becoming HIM{ellipses}
        </h1>
        <div className="loading-bar-container">
          <div
            className="loading-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default LoadingScreen
