import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Home,
  Lock,
  Plus,
  X,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  buildRequiredRoomsForLayout,
  OPTIONAL_ROOM_CATALOG,
} from '../../constants/homeConfigurationConfig'
import {
  getHomeLayoutById,
  getHomeLayoutByType,
  getRoomCountSummary,
  HOME_LAYOUTS,
} from '../../constants/homeLayouts'
import { FloorPlanPreview } from './FloorPlanPreview'

/**
 * Step 3 — Complete Home Configuration Screen.
 * Heading: "Tell Us About Your Home".
 * Shows 5 home type cards (1BHK–4BHK + Luxury Villa), locked required rooms,
 * configurable optional spaces (including custom named spaces), optional
 * dimensions & requirements, and a final Configuration Summary with Edit.
 */
export function HomeConfigurator({
  selectedHomeType = null,
  selectedLayoutId = null,
  optionalRooms = [],
  roomDimensions = { length: '', width: '', height: '', unit: 'ft' },
  additionalRequirements = '',
  isTransitioning = false,
  onSelectLayout,
  onToggleOptionalRoom,
  onAddCustomOptionalRoom,
  onRemoveOptionalRoom,
  onChangeRoomDimensions,
  onChangeAdditionalRequirements,
  onConfirm,
  onBack,
}) {
  const prefersReducedMotion = useReducedMotion()
  const [hoveredRoomId, setHoveredRoomId] = useState(null)
  const [customRoomDraft, setCustomRoomDraft] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  const configRef = useRef(null)

  const activeLayout =
    getHomeLayoutById(selectedLayoutId) ||
    getHomeLayoutByType(selectedHomeType) ||
    null

  const requiredRooms = buildRequiredRoomsForLayout(activeLayout)
  const safeOptionalRooms = Array.isArray(optionalRooms) ? optionalRooms : []
  const hasDims = Boolean(
    roomDimensions?.length || roomDimensions?.width || roomDimensions?.height,
  )

  const handleCardSelect = (layout) => {
    onSelectLayout?.(layout.layoutId)
    setHoveredRoomId(null)
    setShowSummary(false)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        configRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    }
  }

  const handleAddCustom = () => {
    if (!customRoomDraft.trim()) return
    const added = onAddCustomOptionalRoom?.(customRoomDraft)
    if (added) setCustomRoomDraft('')
  }

  return (
    <main
      aria-labelledby="aureva-home-config-heading"
      className="min-h-[100dvh] w-full overflow-x-hidden bg-cream text-charcoal"
    >
      {/* Minimal Top Bar */}
      <header className="border-b border-charcoal/10 bg-cream/95">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12 lg:py-5">
          <button
            type="button"
            disabled={isTransitioning}
            onClick={onBack}
            className="group inline-flex cursor-pointer items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/85 transition-colors hover:text-deep-walnut disabled:opacity-50"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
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

      <section className="mx-auto w-full max-w-7xl px-5 pb-20 pt-11 sm:px-8 sm:pt-14 lg:px-12">
        {/* Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
            <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Complete Home Configuration</span>
          </p>
          <h1
            id="aureva-home-config-heading"
            className="mt-3.5 font-serif text-[2.25rem] font-normal leading-[1.08] text-charcoal sm:text-[3.1rem] lg:text-[3.65rem]"
          >
            Tell Us About Your Home
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-sans text-[14.5px] leading-relaxed text-charcoal/74 sm:text-[15.5px]">
            Every home has its own story. Select your home type so our AUREVA
            consultant can prepare the right visit.
          </p>
        </motion.div>

        {/* Five Home Type Cards */}
        <div
          role="radiogroup"
          aria-label="Choose your home type"
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {HOME_LAYOUTS.map((layout, index) => {
            const isSelected = activeLayout?.layoutId === layout.layoutId
            return (
              <motion.button
                key={layout.layoutId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleCardSelect(layout)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: prefersReducedMotion ? 0 : 0.05 + index * 0.04,
                  ease: EDITORIAL_EASE,
                }}
                className={`group flex h-full cursor-pointer flex-col overflow-hidden border text-left transition-all duration-300 ${
                  isSelected
                    ? 'border-deep-walnut bg-beige/40 shadow-[0_18px_42px_rgba(41,37,31,0.12)]'
                    : 'border-charcoal/14 bg-white/85 hover:border-walnut/75 hover:bg-white'
                }`}
              >
                <div className="relative aspect-[100/68] w-full overflow-hidden border-b border-charcoal/10 bg-cream">
                  <FloorPlanPreview layout={layout} />
                  <span className="pointer-events-none absolute left-3 top-3 border border-charcoal/15 bg-cream/92 px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-charcoal/80">
                    {layout.number} &bull; {layout.eyebrow}
                  </span>
                  {isSelected && (
                    <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 bg-deep-walnut px-2.5 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-cream">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                      <span>Selected</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-serif text-[1.6rem] font-normal text-charcoal">
                        {layout.title}
                      </h2>
                      <span className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-walnut">
                        {getRoomCountSummary(layout)}
                      </span>
                    </div>
                    <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/72">
                      {layout.shortDescription}
                    </p>
                    <ul className="mt-3.5 flex flex-wrap gap-1.5">
                      {layout.features.map((feat) => (
                        <li
                          key={feat}
                          className="border border-charcoal/12 bg-cream/85 px-2.5 py-1 font-sans text-[10px] font-medium text-charcoal/80"
                        >
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Room Configuration, Optional Rooms, Dimensions & Summary */}
        <div ref={configRef} className="mt-12 scroll-mt-6">
          <AnimatePresence mode="wait">
            {activeLayout && !showSummary && (
              <motion.section
                key={`cfg-${activeLayout.layoutId}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                className="space-y-8 border border-deep-walnut/30 bg-white p-6 shadow-[0_20px_54px_rgba(41,37,31,0.08)] sm:p-8"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  {/* Blueprint */}
                  <div className="lg:col-span-5">
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                      Illustrative Layout Preview
                    </p>
                    <div className="mt-3 aspect-[100/68] w-full overflow-hidden border border-charcoal/15 bg-cream">
                      <FloorPlanPreview
                        layout={activeLayout}
                        large
                        hoveredRoomId={hoveredRoomId}
                        onRoomHover={setHoveredRoomId}
                      />
                    </div>
                  </div>

                  {/* Required + Optional Rooms */}
                  <div className="space-y-6 lg:col-span-7">
                    <div>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                        Included Template Rooms (Required)
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {requiredRooms.map((room) => (
                          <li
                            key={room.roomId}
                            onMouseEnter={() => setHoveredRoomId(room.roomId)}
                            onMouseLeave={() => setHoveredRoomId(null)}
                            className="inline-flex items-center gap-1.5 border border-charcoal/14 bg-cream/75 px-3 py-1.5 font-sans text-[12px] text-charcoal"
                          >
                            <Lock className="h-3 w-3 text-walnut" strokeWidth={1.6} />
                            <span>{room.roomName}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                        Add Optional Spaces
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {OPTIONAL_ROOM_CATALOG.map((opt) => {
                          const active = safeOptionalRooms.some(
                            (r) => r.roomId === opt.roomId,
                          )
                          return (
                            <button
                              key={opt.roomId}
                              type="button"
                              aria-pressed={active}
                              onClick={() => onToggleOptionalRoom?.(opt)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-sans text-[12px] transition-colors ${
                                active
                                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                                  : 'border-charcoal/18 bg-white text-charcoal hover:border-walnut'
                              }`}
                            >
                              {active ? (
                                <Check className="h-3 w-3" strokeWidth={2.2} />
                              ) : (
                                <Plus className="h-3 w-3" strokeWidth={1.6} />
                              )}
                              <span>{opt.roomName}</span>
                            </button>
                          )
                        })}
                      </div>

                      {/* Custom Optional Room */}
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={customRoomDraft}
                          onChange={(e) => setCustomRoomDraft(e.target.value)}
                          maxLength={50}
                          placeholder="Add another space (e.g., Puja Room, Balcony)..."
                          className="h-10 flex-1 border border-charcoal/20 bg-cream/40 px-3 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustom}
                          disabled={customRoomDraft.trim().length < 2}
                          className="inline-flex h-10 cursor-pointer items-center gap-1 border border-deep-walnut bg-beige/40 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-deep-walnut hover:bg-deep-walnut hover:text-cream disabled:opacity-45"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      {safeOptionalRooms.some((r) => r.isCustom) && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {safeOptionalRooms
                            .filter((r) => r.isCustom)
                            .map((r) => (
                              <span
                                key={r.roomId}
                                className="inline-flex items-center gap-1.5 border border-deep-walnut/40 bg-beige/45 px-2.5 py-1 font-sans text-[11.5px] text-deep-walnut"
                              >
                                <span>{r.roomName}</span>
                                <button
                                  type="button"
                                  onClick={() => onRemoveOptionalRoom?.(r.roomId)}
                                  aria-label={`Remove ${r.roomName}`}
                                  className="cursor-pointer hover:text-charcoal"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Dimensions & Notes */}
                <div className="grid grid-cols-1 gap-6 border-t border-charcoal/10 pt-6 lg:grid-cols-2">
                  <div>
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                      Approximate Main Room Dimensions (Optional)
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
                    <p className="mt-1.5 font-sans text-[11px] text-charcoal/55">
                      Skip if you do not know exact measurements yet.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="home-additional-req"
                      className="block font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut"
                    >
                      Anything else we should know about your home?
                    </label>
                    <textarea
                      id="home-additional-req"
                      rows={2}
                      maxLength={500}
                      value={additionalRequirements}
                      onChange={(e) => onChangeAdditionalRequirements?.(e.target.value)}
                      placeholder="Example: I want a spacious living room with a large sofa and a modern TV unit."
                      className="mt-2.5 w-full resize-none border border-charcoal/20 bg-cream/40 px-3 py-2 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-5">
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 border border-charcoal/22 bg-cream px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Back to Experience Selection</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSummary(true)}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 bg-charcoal px-7 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream hover:bg-deep-walnut"
                  >
                    <span>Review Configuration Summary</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </motion.section>
            )}

            {activeLayout && showSummary && (
              <motion.section
                key="cfg-summary"
                aria-label="Configuration Summary"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                className="space-y-6 border border-deep-walnut/35 bg-white p-6 shadow-[0_24px_60px_rgba(41,37,31,0.1)] sm:p-9"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-charcoal/10 pb-4">
                  <div>
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                      Configuration Summary
                    </p>
                    <h2 className="mt-1 font-serif text-[2rem] font-normal text-charcoal">
                      Home Type: {activeLayout.title}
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

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                      Included Rooms
                    </p>
                    <ul className="mt-2.5 space-y-1 font-sans text-[13px] text-charcoal">
                      {requiredRooms.map((r) => (
                        <li key={r.roomId}>&bull; {r.roomName}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
                        Additional Spaces
                      </p>
                      {safeOptionalRooms.length > 0 ? (
                        <ul className="mt-2 space-y-1 font-sans text-[13px] text-charcoal">
                          {safeOptionalRooms.map((r) => (
                            <li key={r.roomId}>&bull; {r.roomName}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 font-sans text-[12.5px] text-charcoal/55">
                          No additional spaces added.
                        </p>
                      )}
                    </div>

                    {hasDims && (
                      <p className="font-sans text-[12.5px] text-charcoal/80">
                        <strong className="font-medium text-charcoal">Dimensions:</strong>{' '}
                        {[roomDimensions.length, roomDimensions.width, roomDimensions.height]
                          .filter(Boolean)
                          .join(' × ')}{' '}
                        {roomDimensions.unit || 'ft'}
                      </p>
                    )}

                    {additionalRequirements && (
                      <p className="font-sans text-[12.5px] text-charcoal/80">
                        <strong className="font-medium text-charcoal">Notes:</strong>{' '}
                        {additionalRequirements}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setShowSummary(false)}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 border border-charcoal/22 bg-cream px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Edit Configuration</span>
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
        </div>
      </section>
    </main>
  )
}
