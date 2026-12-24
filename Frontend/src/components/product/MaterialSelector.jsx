import { formatINR } from '../../utils/formatCurrency'

export function MaterialSelector({
  options,
  selectedMaterial,
  onSelectMaterial,
}) {
  return (
    <div>
      <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
        Material:{' '}
        <span className="font-medium text-charcoal">
          {selectedMaterial?.label}
        </span>
      </p>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {options.map((option) => {
          const isSelected = selectedMaterial?.id === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectMaterial(option)}
              aria-pressed={isSelected}
              className={`cursor-pointer border px-3.5 py-2.5 text-left transition-all duration-300 ${
                isSelected
                  ? 'border-charcoal bg-charcoal text-cream'
                  : 'border-charcoal/20 bg-transparent text-charcoal hover:border-deep-walnut'
              }`}
            >
              <span className="block font-sans text-[11.5px] font-medium tracking-[0.06em]">
                {option.label}
              </span>
              <span
                className={`mt-0.5 block font-sans text-[10px] ${
                  isSelected ? 'text-cream/75' : 'text-charcoal/55'
                }`}
              >
                {option.priceDelta > 0
                  ? `+${formatINR(option.priceDelta)}`
                  : 'Included'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
