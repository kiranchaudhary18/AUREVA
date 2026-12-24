import { motion } from 'framer-motion'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function AnimatedSection({
  children,
  className = '',
  delay = 0,
  yOffset = 24,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function RevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ clipPath: 'inset(6% 0% 0% 0%)', opacity: 0.85 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.95, delay, ease: EDITORIAL_EASE }}
      className={`overflow-hidden ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        initial={{ scale: 1.06 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.15, delay, ease: EDITORIAL_EASE }}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </motion.div>
  )
}
