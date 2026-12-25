import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'

/**
 * Luxury minimal loading screen wired directly to Drei's real `useProgress()`.
 * Never fabricates fake progress percentages; shows indeterminate indicator
 * while procedural scene initializes and real % once external assets load.
 */
export function ExploreHomeLoader({ isReady = false }) {
  const { active, progress, total } = useProgress()
  const showLoader = !isReady || active
  const hasRealProgress = total > 0 && progress > 0

  return (
    <AnimatePresence>
      {showLoader && (
        <motion.div
          key="explore-loader"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-cream px-6 text-center"
        >
          <p className="font-serif text-[1.9rem] font-normal tracking-[0.26em] text-charcoal sm:text-[2.2rem]">
            AUREVA
          </p>
          <p className="mt-2 font-sans text-[10px] font-medium uppercase tracking-[0.3em] text-walnut">
            Preparing Your 3D Space
          </p>

          <div className="mt-8 h-[2px] w-48 overflow-hidden bg-beige">
            {hasRealProgress ? (
              <motion.div
                className="h-full bg-deep-walnut"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.round(progress))}%` }}
                transition={{ duration: 0.25 }}
              />
            ) : (
              <motion.div
                className="h-full w-1/3 bg-deep-walnut"
                animate={{ x: ['-100%', '300%'] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.35,
                  ease: 'easeInOut',
                }}
              />
            )}
          </div>

          {hasRealProgress && (
            <p className="mt-3 font-sans text-[11px] tracking-[0.16em] text-charcoal/65">
              {Math.min(100, Math.round(progress))}%
            </p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
