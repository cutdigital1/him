import React, { useState, useEffect, useRef } from 'react'

interface TypingTextProps {
  text: string
  className?: string
}

const TypingText: React.FC<TypingTextProps> = ({ text, className = '' }) => {
  const [displayText, setDisplayText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [cursorVisible, setCursorVisible] = useState(true)
  const [hasStarted, setHasStarted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true)
        }
      },
      {
        threshold: 0.3, // Trigger when 30% of the element is visible
        rootMargin: '0px 0px -100px 0px' // Trigger slightly before fully in view
      }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current)
      }
    }
  }, [hasStarted])

  useEffect(() => {
    if (!hasStarted) return

    let typingTimeout: NodeJS.Timeout
    let cursorTimeout: NodeJS.Timeout

    if (currentIndex < text.length) {
      // Much slower typing speed - 200-350ms per character
      const typingSpeed = Math.random() * 150 + 200 // 200-350ms
      typingTimeout = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex])
        setCurrentIndex(prev => prev + 1)
      }, typingSpeed)
    } else if (!isComplete) {
      setIsComplete(true)
      // Hide cursor after completion
      setTimeout(() => setCursorVisible(false), 2000)
    }

    // Slower cursor blinking effect
    if (!isComplete) {
      cursorTimeout = setTimeout(() => {
        setCursorVisible(prev => !prev)
      }, 800)
    }

    return () => {
      clearTimeout(typingTimeout)
      clearTimeout(cursorTimeout)
    }
  }, [currentIndex, text, isComplete, hasStarted])

  return (
    <div ref={containerRef} className={className}>
      {displayText}
      {!isComplete && cursorVisible && hasStarted && <span className="typing-cursor">|</span>}
    </div>
  )
}

export default TypingText
