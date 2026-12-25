import { motion, useReducedMotion } from 'framer-motion'
import {
  Check,
  Eye,
  Info,
  RotateCcw,
  Scale,
  Undo2,
  X,
} from 'lucide-react'
import { getSupportedCustomizationCapabilities } from '../constants/customizationConfig'

/**
 * Reusable live customization controls rendered inside FurnitureProductPanel (Step 14).
 * Shows ONLY real color/variant options supported by the loaded AUREVA product,
 * adds Original vs Customized live comparison, Undo / Cancel / Apply controls,
 * and opens side-by-side product comparison.
 */
export function FurnitureCustomizationPanel({
  product,
  selectedColor,
  selectedVariantId,
  defaultColor = '',
  defaultVariantId = null,
  isComparingOriginal = false,
  onToggleCompareOriginal,
  canUndoCustomization = false,
  onUndoCustomization,
  hasUnappliedChanges = false,
  onApplyCustomization,
  onCancelCustomization,
  onOpenComparison,
  onSelectColor,
  onSelectVariant,
  onReset,
}) {
  const prefersReducedMotion = useReducedMotion()
  if (!product) return null

  const colorOptions = Array.isArray(product.colorOptions) ? product.colorOptions : []
  const variants = Array.isArray(product.variants) ? product.variants : []
  const hasAnyOptions = colorOptions.length > 0 || variants.length > 0

  if (!hasAnyOptions && !onOpenComparison) return null

  const capabilities = getSupportedCustomizationCapabilities(product)
  const isModified =
    (colorOptions.length > 0 && selectedColor && selectedColor !== defaultColor) ||
    (variants.length > 0 && selectedVariantId !== defaultVariantId)

  return (
    <section className="space-y-3.5 border-t border-charcoal/10 pt-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
            Customize Your Furniture
          </p>
          {capabilities.surfaceLabel && (
            <p className="mt-0.5 font-sans text-[11px] text-charcoal/58">
              Live 3D Preview: {capabilities.surfaceLabel}
            </p>
          )}
        </div>

        {isModified && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-deep-walnut transition-colors hover:border-deep-walnut"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Before / After Live 3D Toggle */}
      {isModified && onToggleCompareOriginal && (
        <div
          role="group"
          aria-label="Compare original and customized preview"
          className="grid grid-cols-2 border border-charcoal/16 bg-white p-0.5"
        >
          <button
            type="button"
            onClick={() => onToggleCompareOriginal(true)}
            aria-pressed={isComparingOriginal}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
              isComparingOriginal
                ? 'bg-charcoal text-cream'
                : 'text-charcoal/70 hover:text-charcoal'
            }`}
          >
            <Eye className="h-3 w-3" strokeWidth={1.6} />
            <span>Original</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleCompareOriginal(false)}
            aria-pressed={!isComparingOriginal}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
              !isComparingOriginal
                ? 'bg-deep-walnut text-cream'
                : 'text-charcoal/70 hover:text-charcoal'
            }`}
          >
            <Check className="h-3 w-3" strokeWidth={1.8} />
            <span>Customized</span>
          </button>
        </div>
      )}

      {/* Real Color Swatches */}
      {colorOptions.length > 0 && (
        <div>
          <p className="font-sans text-[11px] text-charcoal/70">
            Selected Finish:{' '}
            <strong className="font-medium text-charcoal">
              {isComparingOriginal
                ? `${defaultColor || colorOptions[0].name} (Original Preview)`
                : selectedColor || colorOptions[0].name}
            </strong>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {colorOptions.map((c) => {
              const active = selectedColor === c.name
              return (
                <motion.button
                  key={c.name}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => onSelectColor?.(c)}
                  aria-pressed={active}
                  title={`Apply ${c.name} to 3D preview`}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 font-sans text-[11px] transition-all duration-200 ${
                    active
                      ? 'border-deep-walnut bg-beige/65 text-charcoal shadow-xs'
                      : 'border-charcoal/16 bg-white text-charcoal/78 hover:border-walnut'
                  }`}
                >
                  <span
                    className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-charcoal/25"
                    style={{ backgroundColor: c.hex || '#D6C6B2' }}
                  >
                    {active && (
                      <motion.span
                        initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.18 }}
                      >
                        <Check
                          className="h-2 w-2"
                          strokeWidth={3}
                          style={{
                            color:
                              String(c.hex || '').toLowerCase() === '#29251f' ||
                              String(c.hex || '').toLowerCase() === '#684b38'
                                ? '#F4EFE6'
                                : '#29251F',
                          }}
                        />
                      </motion.span>
                    )}
                  </span>
                  <span>{c.name}</span>
                </motion.button>
              )
            })}
          </div>
        </div>
      )}

      {/* Real Variant Options (only displayed when product actually defines variants) */}
      {variants.length > 0 && (
        <div>
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal/70">
            Available Variants
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((variant) => {
              const out = Number(variant.stock ?? 0) <= 0
              const active = String(selectedVariantId) === String(variant._id)
              const label =
                [variant.size, variant.material, variant.color]
                  .filter(Boolean)
                  .join(' · ') || 'Standard'
              return (
                <button
                  key={variant._id}
                  type="button"
                  disabled={out}
                  onClick={() => onSelectVariant?.(variant)}
                  aria-pressed={active}
                  className={`cursor-pointer border px-3 py-1.5 font-sans text-[11px] transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-45 ${
                    active
                      ? 'border-deep-walnut bg-deep-walnut text-cream'
                      : 'border-charcoal/18 bg-white text-charcoal hover:border-walnut'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Honest Limitation / Approximation Notice */}
      {capabilities.unsupportedNotice && (
        <div className="flex items-start gap-2 border border-charcoal/12 bg-beige/30 px-3 py-2 font-sans text-[10.5px] leading-relaxed text-charcoal/70">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-walnut" strokeWidth={1.6} />
          <span>{capabilities.unsupportedNotice}</span>
        </div>
      )}

      {/* Undo / Cancel / Apply Row */}
      {(canUndoCustomization || hasUnappliedChanges) && (
        <div className="space-y-2 pt-0.5">
          {hasUnappliedChanges && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCancelCustomization}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 border border-charcoal/20 bg-white font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal/80 transition-colors hover:border-charcoal hover:text-charcoal"
              >
                <X className="h-3 w-3" strokeWidth={1.6} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={onApplyCustomization}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 bg-deep-walnut font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-charcoal"
              >
                <Check className="h-3 w-3" strokeWidth={1.8} />
                <span>Apply &amp; Save</span>
              </button>
            </div>
          )}

          {canUndoCustomization && onUndoCustomization && (
            <button
              type="button"
              onClick={onUndoCustomization}
              className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 border border-charcoal/18 bg-white font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal/80 transition-colors hover:border-deep-walnut hover:text-deep-walnut"
            >
              <Undo2 className="h-3 w-3" strokeWidth={1.6} />
              <span>Undo Last Finish Change</span>
            </button>
          )}
        </div>
      )}

      {isModified && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 border border-charcoal/18 bg-cream font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/80 transition-colors hover:border-charcoal hover:text-charcoal"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
          <span>Reset to Original</span>
        </button>
      )}

      {/* Side-by-Side Product Comparison Trigger */}
      {onOpenComparison && (
        <button
          type="button"
          onClick={onOpenComparison}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 border border-walnut/45 bg-beige/35 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/65"
        >
          <Scale className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Compare Similar Products</span>
        </button>
      )}
    </section>
  )
}
