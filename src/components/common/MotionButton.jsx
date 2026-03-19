import { motion } from 'framer-motion'

function MotionButton({ children, whileTap, ...props }) {
  return (
    <motion.button whileTap={whileTap ?? { scale: 0.95 }} {...props}>
      {children}
    </motion.button>
  )
}

export default MotionButton
