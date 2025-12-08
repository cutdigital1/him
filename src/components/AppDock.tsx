import { motion } from 'framer-motion'
import './AppDock.css'

const apps = [
  {
    name: 'Pumpfun',
    icon: '/elements/pump_logo.png',
    link: 'https://pump.fun/coin/GeGDoC38qd123FgmEceczBrfiEuieBhTNgnnAagopump',
  },
  {
    name: 'X',
    icon: '/elements/x_logo.png',
    link: 'https://x.com/i/communities/1998081920458981886',
  },
]

const AppDock: React.FC = () => {
  const handleAppClick = (app: typeof apps[0]) => {
    if (app.link) {
      window.open(app.link, '_blank')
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
        {apps.map((app) => (
          <motion.div
            key={app.name}
            className="dock-item"
            whileHover={{ scale: 1.1 }}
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
