import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Edit3 } from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { EXPERIENCE_IDS } from '../../constants/experienceConfig'
import { getIndividualSpaceConfig } from '../../constants/homeConfigurationConfig'

/**
 * Step 3 — Individual Space Configuration Screen.
 * Shown for Home Office, Living Room, Bedroom, Dining Room, and Other Space.
 * Strictly NEVER renders BHK cards. Includes tailored size/type options,
 * optional dimensions & requirements, and a review summary with Edit.
 */
export function IndividualSpaceConfigurator({
  experienceType,
  customSpaceName = '',
  customSpaceDescription = '',
  spaceVariant = null,
  roomDimensions = { length: '', width: '', height: '', unit: 'ft' },
  additionalRequirements = '',
  isTransitioning = false,
  onSelectSpaceVariant,
  onChangeCustomSpaceDescription,
  onChangeRoomDimensions,
  onChangeAdditionalRequirements,
  onConfirm,
  onBack,
}) {
  const prefersReducedMotion = useReducedMotion()
  const [showSummary, setShowSummary] = useState(false)
  const config = getIndividualSpaceConfig(experienceType)

  if (!config) return null

  const isOther = experienceType === EXPERIENCE_IDS.OTHER_SPACE
  const displayName =
    isOther && customSpaceName.trim() ? customSpaceName.trim() : config.defaultRoomName
  const selectedOption = config.options.find((o) => o.id === spaceVariant) || null
  const hasDims = Boolean(
    roomDimensions?.length || roomDimensions?.width || roomDimensions?.height,
  )

  return (
    <main
      aria-labelledby="aureva-space-config-heading"
      className="min-h-[100dvh] w-full overflow-x-hidden bg-cream text-charcoal"
    >
      <header className="border-b border-charcoal/10 bg-cream/95">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:py-5">
          <button
            type="button"
            disabled={isTransitioning}
            onClick={onBack}
            className="group inline-flex cursor-pointer items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/85 hover:text-deep-walnut disabled:opacity-50"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Back to Experiences</span>
            <span className="sm:hidden">Back</span>
          </button>

          <Link
            to="/"
            className="font-serif text-[1rem] tracking-[0.26em] text-charcoal sm:text-[1.15rem]"
          >
            AUREVA
          </Link>

          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
            Step 2 of 3
          </span>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
            Space Configuration
          </p>
          <h1
            id="aureva-space-config-heading"
            className="mt-3.5 font-serif text-[2.2rem] font-normal leading-tight text-charcoal sm:text-[3rem]"
          >
            {isOther ? displayName : config.title}
          </h1>
          <p className="mt-3.5 font-sans text-[14.5px] leading-relaxed text-charcoal/74">
            {config.subtitle}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!showSummary ? (
            <motion.div
              key="space-edit"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              className="mt-10 space-y-8"
            >
              {/* Three Tailored Option Cards */}
              <div
                role="radiogroup"
                aria-label={`${displayName} options`}
                className="grid grid-cols-1 gap-5 md:grid-cols-3"
              >
                {config.options.map((opt) => {
                  const selected = spaceVariant === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onSelectSpaceVariant?.(opt.id)}
                      className={`flex cursor-pointer flex-col justify-between border p-6 text-left transition-all duration-250 ${
                        selected
                          ? 'border-deep-walnut bg-beige/45 shadow-[0_16px_38px_rgba(41,37,31,0.1)]'
                          : 'border-charcoal/14 bg-white/90 hover:border-walnut'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-serif text-[1.45rem] font-normal text-charcoal">
                            {opt.label}
                          </h2>
                          {selected && (
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-deep-walnut text-cream">
                              <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/72">
                          {opt.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Optional Description (Other Space) */}
              {isOther && (
                <div className="border border-charcoal/14 bg-white p-6">
                  <label
                    htmlFor="custom-space-desc"
                    className="block font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut"
                  >
                    Describe Your {displayName} (Optional)
                  </label>
                  <textarea
                    id="custom-space-desc"
                    rows={2}
                    maxLength={400}
                    value={customSpaceDescription}
                    onChange={(e) => onChangeCustomSpaceDescription?.(e.target.value)}
                    placeholder="Share how you plan to use this room or any furniture preferences..."
                    className="mt-2.5 w-full resize-none border border-charcoal/20 bg-cream/40 px-3 py-2 font-sans text-[13px] text-charcoal focus:border-deep-walnut focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {/* Optional Dimensions & Additional Requirements */}
              <div className="grid grid-cols-1 gap-6 border border-charcoal/14 bg-white p-6 lg:grid-cols-2">
                <div>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                    Approximate Room Dimensions (Optional)
                  </p>
                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    {['length', 'width', 'height'].map((field) => (
                      <input
                        key={field}
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={roomDimensions?.[field] || ''}
                        onChange={(e) =>
                          onChangeRoomDimensions?.({ [field]: e.target.value })
                        }
                        placeholder={field[0].toUpperCase() + field.slice(1)}
                        aria-label={`Approximate ${field}`}
                        className="h-10 border border-charcoal/20 bg-cream/40 px-2.5 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:bg-white focus:outline-none"
                      />
                    ))}
                    <select
                      value={roomDimensions?.unit || 'ft'}
                      onChange={(e) =>
                        onChangeRoomDimensions?.({ unit: e.target.value })
                      }
                      aria-label="Dimension unit"
                      className="h-10 border border-charcoal/20 bg-cream/40 px-2 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                    >
                      <option value="ft">ft</option>
                      <option value="m">m</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="space-additional-req"
                    className="block font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut"
                  >
                    Anything else we should know about your home?
                  </label>
                  <textarea
                    id="space-additional-req"
                    rows={2}
                    maxLength={500}
                    value={additionalRequirements}
                    onChange={(e) => onChangeAdditionalRequirements?.(e.target.value)}
                    placeholder="Example: I want a warm reading corner with extra storage."
                    className="mt-2.5 w-full resize-none border border-charcoal/20 bg-cream/40 px-3 py-2 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 border border-charcoal/22 bg-white px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Back to Experience Selection</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={() => setShowSummary(true)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 bg-charcoal px-7 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Review Summary</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.section
              key="space-summary"
              aria-label="Space Configuration Summary"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              className="mx-auto mt-10 max-w-3xl space-y-6 border border-deep-walnut/35 bg-white p-6 shadow-[0_24px_60px_rgba(41,37,31,0.1)] sm:p-9"
            >
              <div className="flex items-start justify-between gap-3 border-b border-charcoal/10 pb-4">
                <div>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                    Configuration Summary
                  </p>
                  <h2 className="mt-1 font-serif text-[2rem] font-normal text-charcoal">
                    {displayName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-cream px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-deep-walnut"
                >
                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Edit</span>
                </button>
              </div>

              <dl className="space-y-3 font-sans text-[13.5px] text-charcoal">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                    Selected Size / Type
                  </dt>
                  <dd className="mt-0.5">{selectedOption?.label}</dd>
                </div>
                {isOther && customSpaceDescription && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                      Space Description
                    </dt>
                    <dd className="mt-0.5 text-charcoal/80">{customSpaceDescription}</dd>
                  </div>
                )}
                {hasDims && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                      Approximate Dimensions
                    </dt>
                    <dd className="mt-0.5 text-charcoal/80">
                      {[roomDimensions.length, roomDimensions.width, roomDimensions.height]
                        .filter(Boolean)
                        .join(' × ')}{' '}
                      {roomDimensions.unit || 'ft'}
                    </dd>
                  </div>
                )}
                {additionalRequirements && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                      Additional Requirements
                    </dt>
                    <dd className="mt-0.5 text-charcoal/80">{additionalRequirements}</dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-5">
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 border border-charcoal/22 bg-cream px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Edit Selection</span>
                </button>
                <button
                  type="button"
                  disabled={isTransitioning}
                  onClick={onConfirm}
                  className="inline-flex h-12 cursor-pointer items-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream hover:bg-deep-walnut disabled:opacity-55"
                >
                  <span>Continue to 3D Home Preview</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </section>
    </main>
  )
}
