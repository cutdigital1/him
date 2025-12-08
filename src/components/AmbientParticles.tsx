import React, { useEffect, useState } from 'react'
import './AmbientParticles.css'

interface Particle {
  id: number
  x: number
  y: number
  size: number
  duration: number
  delay: number
  opacity: number
}

const AmbientParticles: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    // Create initial particles
    const initialParticles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 3,
      duration: 20 + Math.random() * 25,
      delay: Math.random() * 10,
      opacity: 0.4 + Math.random() * 0.6
    }))

    setParticles(initialParticles)

    // Periodically add new particles
    const interval = setInterval(() => {
      setParticles(prev => {
        // Remove old particles and add new ones
        const newParticle: Particle = {
          id: Date.now() + Math.random(),
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: 2 + Math.random() * 3,
          duration: 20 + Math.random() * 25,
          delay: 0,
          opacity: 0.4 + Math.random() * 0.6
        }
        // Keep max 30 particles
        return [...prev.slice(-29), newParticle]
      })
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="ambient-particles">
      {particles.map((particle) => {
        const randomX = (Math.random() - 0.5) * 200
        const randomY = (Math.random() - 0.5) * 200
        return (
          <div
            key={particle.id}
            className="ambient-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`,
              '--random-x': randomX,
              '--random-y': randomY
            } as React.CSSProperties & { '--random-x': number; '--random-y': number }}
          />
        )
      })}
    </div>
  )
}

export default AmbientParticles

