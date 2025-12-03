import React, { useState, useEffect } from 'react'
import './FloatingText.css'

const phrases = [
  "i am HIM.",
  "become HIM.",
  "bro is HIM.",
  "unleash your inner HIM.",
  "channel the HIM inside.",
  "big HIM energy.",
  "HIM mode."
]

interface TextElement {
  id: number
  text: string
  x: number
  y: number
  opacity: number
  scale: number
  phase: 'fadeIn' | 'visible' | 'fadeOut'
}

const FloatingText: React.FC = () => {
  const [textElements, setTextElements] = useState<TextElement[]>([])
  const [nextId, setNextId] = useState(0)

  useEffect(() => {
    let timeoutId: NodeJS.Timeout

    const createTextElement = () => {
      const newElement: TextElement = {
        id: nextId,
        text: phrases[Math.floor(Math.random() * phrases.length)],
        x: Math.random() * (window.innerWidth - 300) + 50, // Keep text within bounds
        y: Math.random() * (window.innerHeight - 200) + 50,
        opacity: 0,
        scale: 0.8,
        phase: 'fadeIn'
      }

      setTextElements(prev => [...prev, newElement])
      setNextId(prev => prev + 1)

      // Start the animation cycle for this element
      setTimeout(() => animateElement(newElement.id), 50)

      // Schedule next text with random delay (4-9 seconds)
      const randomDelay = 4000 + Math.random() * 5000 // 4-9 seconds
      timeoutId = setTimeout(createTextElement, randomDelay)
    }

    const animateElement = (id: number) => {
      // Fade in
      setTextElements(prev =>
        prev.map(el =>
          el.id === id
            ? { ...el, opacity: 1, scale: 1, phase: 'visible' }
            : el
        )
      )

      // Stay visible for 2 seconds, then fade out
      setTimeout(() => {
        setTextElements(prev =>
          prev.map(el =>
            el.id === id
              ? { ...el, opacity: 0, scale: 1, phase: 'fadeOut' }
              : el
          )
        )

        // Remove element after fade out transition (0.8s)
        setTimeout(() => {
          setTextElements(prev => prev.filter(el => el.id !== id))
        }, 800)
      }, 2000) // Stay visible for 2 seconds
    }

    // Create initial text element after random delay (2-5 seconds)
    const initialDelay = 2000 + Math.random() * 3000 // 2-5 seconds
    timeoutId = setTimeout(createTextElement, initialDelay)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [nextId])

  return (
    <div className="floating-text-container">
      {textElements.map(element => (
        <div
          key={element.id}
          className="floating-text"
          style={{
            left: `${element.x}px`,
            top: `${element.y}px`,
            opacity: element.opacity,
            transform: `scale(${element.scale})`,
          }}
        >
          {element.text}
        </div>
      ))}
    </div>
  )
}

export default FloatingText
