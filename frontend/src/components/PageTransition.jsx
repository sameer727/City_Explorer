import { motion, useReducedMotion } from 'framer-motion';

export default function PageTransition({ children }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
      transition={{
        duration: shouldReduceMotion ? 0.1 : 0.2,
        ease: [0.23, 1, 0.32, 1]
      }}
      className="relative"
    >
      {children}
    </motion.div>
  );
}
