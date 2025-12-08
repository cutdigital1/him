import { motion, useAnimation } from 'framer-motion'
import { useEffect } from 'react'
import './FloatingSilhouette.css'

const FloatingSilhouette = () => {
  const controls = useAnimation()

  useEffect(() => {
    // First animate entrance from top, then start floating
    const sequence = async () => {
      await controls.start({
        y: 0,
        opacity: 1,
        transition: {
          duration: 1.5,
          ease: "easeOut"
        }
      })
      // Then start floating animation
      controls.start({
        y: [0, -20, 0],
        transition: {
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }
      })
    }
    sequence()
  }, [controls])

  // Generate sparkly particles
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: 40 + Math.random() * 20, // Keep particles within beam width (40-60%)
    top: Math.random() * 100, // Random starting position
    delay: Math.random() * 5,
    duration: 4 + Math.random() * 3,
    size: 2 + Math.random() * 2,
  }))

  return (
    <motion.div
      className="floating-silhouette"
      initial={{ y: -200, opacity: 0 }}
      animate={controls}
    >
      <div className="spotlight-beam">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="sparkle-particle"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
          />
        ))}
      </div>
      <img
        src="/elements/him_sil.svg"
        alt="HIM Silhouette"
        className="silhouette-image"
      />
      <div className="glow-effect" />
    </motion.div>
  )
}

export default FloatingSilhouette
