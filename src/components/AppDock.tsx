import { motion } from 'framer-motion'
import './AppDock.css'

const apps = [
  {
    name: 'PFP Generator',
    icon: '/elements/pfp_logo.png',
    link: null, // Future functionality
  },
  {
    name: 'Chat',
    icon: '/elements/chat_logo.png',
    link: null, // Future functionality
  },
  {
    name: 'Pumpfun',
    icon: '/elements/pump_logo.png',
    link: 'https://pump.fun',
  },
  {
    name: 'X',
    icon: '/elements/x_logo.png',
    link: 'https://x.com',
  },
]

interface AppDockProps {
  onChatOpen: () => void
}

const AppDock: React.FC<AppDockProps> = ({ onChatOpen }) => {
  const handleAppClick = (app: typeof apps[0]) => {
    if (app.link) {
      window.open(app.link, '_blank')
    } else if (app.name === 'Chat') {
      onChatOpen()
    } else {
      // Future functionality - for now just log
      console.log(`Clicked ${app.name} - future functionality`)
    }
  }

  return (
    <motion.div
      className="app-dock"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 1 }}
    >
      <div className="dock-container">
        {apps.map((app, index) => (
          <motion.div
            key={app.name}
            className="dock-item"
            whileHover={{ scale: 1.2, y: -10 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleAppClick(app)}
          >
            <img
              src={app.icon}
              alt={app.name}
              className="dock-icon"
            />
            <div className="dock-tooltip">{app.name}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export default AppDock
