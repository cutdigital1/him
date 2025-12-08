import React, { useState, useEffect, useRef } from 'react'
import './ArtTicker.css'

interface ArtItem {
  id: string
  image?: string
  title: string
}

const ArtTicker: React.FC = () => {
  const [scrollPosition, setScrollPosition] = useState(0)
  const [isAutoScrolling, setIsAutoScrolling] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const tickerRef = useRef<HTMLDivElement>(null)
  const autoScrollRef = useRef<NodeJS.Timeout | null>(null)

  // Your actual art pieces - duplicated for smooth infinite loop
  const baseArtItems: ArtItem[] = [
    { id: '1', image: '/elements/ART1.png', title: 'ART1' },
    { id: '2', image: '/elements/ART2.png', title: 'ART2' },
    { id: '3', image: '/elements/ART3.png', title: 'ART3' },
    { id: '4', image: '/elements/ART4.png', title: 'ART4' },
    { id: '5', image: '/elements/ART5.png', title: 'ART5' },
  ]

  // Duplicate items for seamless infinite loop
  const artItems: ArtItem[] = [...baseArtItems, ...baseArtItems]

  const handleScroll = () => {
    if (tickerRef.current) {
      setScrollPosition(tickerRef.current.scrollLeft)
    }
  }

  const startAutoScroll = () => {
    if (autoScrollRef.current) {
      clearInterval(autoScrollRef.current)
    }

    autoScrollRef.current = setInterval(() => {
      if (tickerRef.current && isAutoScrolling && !isHovered) {
        const container = tickerRef.current
        const itemWidth = 350 + 16 // 350px item + 8px margin on each side
        const halfwayPoint = itemWidth * 5 // After first 5 items

        if (container.scrollLeft >= halfwayPoint) {
          // Reset to beginning seamlessly (no visible jump)
          container.scrollLeft = 0
        } else {
          container.scrollLeft += 3 // Faster scroll speed
        }
      }
    }, 50) // Update every 50ms for smooth animation
  }

  const stopAutoScroll = () => {
    if (autoScrollRef.current) {
      clearInterval(autoScrollRef.current)
      autoScrollRef.current = null
    }
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  const getItemScale = (index: number): number => {
    if (!tickerRef.current) return 0.7

    const container = tickerRef.current
    const containerRect = container.getBoundingClientRect()
    const containerCenter = containerRect.left + containerRect.width / 2

    const itemElement = container.children[index] as HTMLElement
    if (!itemElement) return 0.7

    const itemRect = itemElement.getBoundingClientRect()
    const itemCenter = itemRect.left + itemRect.width / 2

    // Calculate distance from center
    const distanceFromCenter = Math.abs(itemCenter - containerCenter)
    const maxDistance = containerRect.width / 2

    // Scale from 0.7 (edges) to 1.0 (center)
    const scale = Math.max(0.7, 1.0 - (distanceFromCenter / maxDistance) * 0.3)

    return scale
  }

  const getItemOpacity = (index: number): number => {
    if (!tickerRef.current) return 0.6

    const container = tickerRef.current
    const containerRect = container.getBoundingClientRect()
    const containerCenter = containerRect.left + containerRect.width / 2

    const itemElement = container.children[index] as HTMLElement
    if (!itemElement) return 0.6

    const itemRect = itemElement.getBoundingClientRect()
    const itemCenter = itemRect.left + itemRect.width / 2

    // Calculate distance from center
    const distanceFromCenter = Math.abs(itemCenter - containerCenter)
    const maxDistance = containerRect.width / 2

    // Opacity from 0.6 (edges) to 1.0 (center)
    const opacity = Math.max(0.6, 1.0 - (distanceFromCenter / maxDistance) * 0.4)

    return opacity
  }

  useEffect(() => {
    const container = tickerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
      // Initial calculation
      handleScroll()
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Auto-scrolling effect
  useEffect(() => {
    if (isAutoScrolling && !isHovered) {
      startAutoScroll()
    } else {
      stopAutoScroll()
    }

    return () => stopAutoScroll()
  }, [isAutoScrolling, isHovered])

  // Start auto-scrolling on mount
  useEffect(() => {
    startAutoScroll()
    return () => stopAutoScroll()
  }, [])

  // Update scales on scroll
  useEffect(() => {
    const container = tickerRef.current
    if (container) {
      const items = container.children
      for (let i = 0; i < items.length; i++) {
        const item = items[i] as HTMLElement
        const scale = getItemScale(i)
        const opacity = getItemOpacity(i)
        item.style.transform = `scale(${scale})`
        item.style.opacity = opacity.toString()
      }
    }
  }, [scrollPosition])

  return (
    <div className="art-ticker-container">
      <div
        className="art-ticker"
        ref={tickerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {artItems.map((item, index) => (
          <div
            key={item.id}
            className="art-item"
            style={{
              backgroundImage: item.image ? `url(${item.image})` : undefined,
              backgroundColor: !item.image ? 'rgba(0, 255, 136, 0.1)' : undefined,
            }}
          >
            {!item.image && (
              <div className="art-placeholder">
                <span>{item.title}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="scroll-indicator">
        {isAutoScrolling ? 'Auto-scrolling • Hover to pause' : 'Paused • Mouse over to resume'}
      </div>
    </div>
  )
}

export default ArtTicker
