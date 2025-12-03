import { motion } from 'framer-motion'
import './FloatingSilhouette.css'

const FloatingSilhouette = () => {
  return (
    <motion.div
      className="floating-silhouette"
      animate={{
        y: [0, -20, 0],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      <div className="spotlight-beam" />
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
