import { motion } from 'framer-motion'

export function ColorSelector({ options, selectedColor, onSelectColor }) {
  return (
    <div>
      <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
        Color:{' '}
        <span className="font-medium text-charcoal">{selectedColor}</span>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {options.map((option) => {
          const isSelected = option.name === selectedColor
          return (
            <button
              key={option.name}
              type="button"
              onClick={() => onSelectColor(option)}
              aria-label={`Select color ${option.name}`}
              aria-pressed={isSelected}
              title={option.name}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center p-1 focus:outline-none"
            >
              {isSelected && (
                <motion.span
                  layoutId="product-color-ring"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 border border-deep-walnut"
                />
              )}
              <span
                className={`block h-full w-full border transition-transform duration-200 ${
                  isSelected
                    ? 'scale-95 border-charcoal/20'
                    : 'border-charcoal/25 hover:scale-105'
                }`}
                style={{ backgroundColor: option.hex }}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
