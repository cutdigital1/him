import React, { useState, useEffect } from 'react'
import './LoadingScreen.css'

interface LoadingScreenProps {
  onLoadingComplete: () => void
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0)
  const [ellipses, setEllipses] = useState('')

  useEffect(() => {
    // Animate ellipses - faster so all 3 dots appear before loading completes
    const ellipsesInterval = setInterval(() => {
      setEllipses(prev => {
        if (prev === '...') return ''
        return prev + '.'
      })
    }, 200)

    // Animate progress bar - sped up
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          clearInterval(ellipsesInterval)
          setTimeout(onLoadingComplete, 300) // Small delay before transitioning
          return 100
        }
        // Variable speed - faster overall
        const increment = prev < 20 ? 4 : prev > 80 ? 2 : 6
        return Math.min(prev + increment, 100)
      })
    }, 30)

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
