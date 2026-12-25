import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Bookmark,
  CheckCircle2,
  Download,
  Home,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { InlineLoader } from '../../../../components/common/InlineLoader'
import { formatINR } from '../../../../utils/formatCurrency'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  FINAL_HOME_TYPE_LABELS,
  FINAL_STYLE_LABELS,
} from '../../constants/finalTourConfig'
import { ROOM_CAMERA_CONFIG } from '../../constants/roomCameraConfig'

/**
 * Personalized Consultation Summary modal (Step 16).
 * Displays verified room-wise furniture selections, AI/template summary,
 * estimated budget, PDF download, and all 5 final actions.
 */
export function FinalConsultationSummaryModal({
  finalTour,
  selectedHomeType = null,
  exploredRooms = [],
  preferences = {},
  summary,
  liveProducts = {},
  isAddingAll = false,
  onEditDreamHome,
  onOpenCollection,
  onAddAllToCart,
}) {
  const prefersReducedMotion = useReducedMotion()
  const isOpen = Boolean(finalTour?.isSummaryOpen)

  const homeLabel =
    finalTour?.aiSummary?.homeLabel ||
    FINAL_HOME_TYPE_LABELS[selectedHomeType] ||
    'Custom Dream Home'
  const styleLabel =
    finalTour?.aiSummary?.styleLabel ||
    FINAL_STYLE_LABELS[preferences?.interiorStyle] ||
    preferences?.interiorStyle ||
    'Not specified'
  const groups = summary?.groups || []
  const exploredLabels = exploredRooms.map((id) => ROOM_CAMERA_CONFIG[id]?.label || id)
  const aiSummary = finalTour?.aiSummary

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-charcoal/52 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Personalized Consultation Summary"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden border border-charcoal/18 bg-cream shadow-[0_30px_76px_rgba(41,37,31,0.3)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-charcoal/12 px-6 py-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Personalized Consultation Summary</span>
                </p>
                <h2 className="mt-1 font-serif text-[1.7rem] font-normal text-charcoal sm:text-[1.95rem]">
                  {homeLabel}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => finalTour.setIsSummaryOpen(false)}
                aria-label="Close consultation summary"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/20 bg-white text-charcoal hover:border-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Home Information Grid */}
              <div className="grid grid-cols-1 gap-3 border border-charcoal/12 bg-white p-4 sm:grid-cols-3">
                <div>
                  <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-walnut">
                    Home Layout
                  </p>
                  <p className="mt-0.5 font-serif text-[1.15rem] text-charcoal">{homeLabel}</p>
                </div>
                <div>
                  <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-walnut">
                    Interior Style
                  </p>
                  <p className="mt-0.5 font-serif text-[1.15rem] text-charcoal">{styleLabel}</p>
                </div>
                <div>
                  <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-walnut">
                    Explored Rooms
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] text-charcoal">
                    {exploredLabels.length > 0 ? exploredLabels.join(' · ') : 'Living Room'}
                  </p>
                </div>
              </div>

              {/* AI-Generated / Template Design Summary */}
              <section className="border border-walnut/35 bg-beige/30 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
                    Design Overview
                  </p>
                  {aiSummary?.providerUsed && (
                    <span className="border border-charcoal/14 bg-cream px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.14em] text-charcoal/65">
                      {aiSummary.providerUsed === 'openai'
                        ? 'AI Consultant Summary'
                        : 'Template Summary'}
                    </span>
                  )}
                </div>

                {finalTour.isLoadingSummary ? (
                  <div className="py-5">
                    <InlineLoader label="Preparing your personalized summary..." />
                  </div>
                ) : (
                  <div className="mt-2 space-y-2.5 font-sans text-[13px] leading-relaxed text-charcoal/85">
                    <p>{aiSummary?.summaryText}</p>
                    {aiSummary?.highlights?.length > 0 && (
                      <ul className="space-y-1 text-[12px] text-charcoal/75">
                        {aiSummary.highlights.map((h, idx) => (
                          <li key={idx}>&bull; {h}</li>
                        ))}
                      </ul>
                    )}
                    {aiSummary?.suggestedNextSteps?.length > 0 && (
                      <div className="border-t border-charcoal/10 pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-walnut">
                          Suggested Next Steps
                        </p>
                        <ul className="mt-1 space-y-0.5 text-[11.5px] text-charcoal/75">
                          {aiSummary.suggestedNextSteps.map((s, idx) => (
                            <li key={idx}>&rarr; {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Furniture Selection Grouped by Room */}
              <section className="space-y-3">
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                  Room-Wise Furniture Selection
                </p>
                {groups.length === 0 ? (
                  <p className="border border-charcoal/12 bg-white p-4 font-sans text-[12.5px] text-charcoal/65">
                    No furniture items have been added to My Dream Home yet.
                  </p>
                ) : (
                  groups.map((group) => (
                    <div key={group.roomId} className="border border-charcoal/12 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2">
                        <h3 className="font-serif text-[1.2rem] font-normal text-charcoal">
                          {group.label} ({group.itemCount})
                        </h3>
                        <span className="font-sans text-[11.5px] font-medium text-deep-walnut">
                          Est. {formatINR(group.estimatedSubtotal)}
                        </span>
                      </div>
                      <ul className="divide-y divide-charcoal/8 pt-1 font-sans text-[12px]">
                        {group.entries.map((entry) => {
                          const prod = liveProducts[entry.productSlug] || liveProducts[entry.productId]
                          const unit = prod ? Number(prod.price || 0) : null
                          const detail = [entry.selectedColor, entry.selectedMaterial]
                            .filter(Boolean)
                            .join(' · ')
                          return (
                            <li key={entry.entryKey} className="flex flex-wrap items-center justify-between gap-2 py-2">
                              <div>
                                <p className="font-medium text-charcoal">
                                  {prod?.name || entry.productSlug}{' '}
                                  <span className="font-normal text-charcoal/55">
                                    &times; {entry.quantity}
                                  </span>
                                </p>
                                {detail && <p className="text-[11px] text-charcoal/60">{detail}</p>}
                              </div>
                              <span className="text-charcoal">
                                {unit !== null ? formatINR(unit * entry.quantity) : 'Unavailable'}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  ))
                )}
              </section>

              {/* Budget Summary */}
              <div className="border border-walnut/40 bg-beige/40 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-charcoal">
                    Total Estimated Furniture Value
                  </span>
                  <span className="font-serif text-[1.8rem] font-normal text-deep-walnut">
                    {formatINR(summary?.estimatedTotal || 0)}
                  </span>
                </div>
                <p className="mt-1 font-sans text-[11px] text-charcoal/65">
                  Estimate only. Final prices, stock availability, offers, taxes, and shipping are validated by the existing backend during Cart &amp; Checkout. Not an official architectural approval or confirmed quotation.
                </p>
              </div>

              {finalTour.pdfError && (
                <p role="alert" className="font-sans text-[12px] text-deep-walnut">
                  {finalTour.pdfError}
                </p>
              )}
            </div>

            {/* Footer Actions (all 5 required final actions + Download PDF) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/12 bg-cream px-6 py-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={finalTour.isDownloadingPdf}
                  onClick={finalTour.downloadPdf}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{finalTour.isDownloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={onEditDreamHome}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                >
                  <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Edit My Dream Home</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCollection}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                >
                  <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>View My Collection</span>
                </button>
                <button
                  type="button"
                  onClick={finalTour.startFinalTour}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Explore Again</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {groups.length > 0 && (
                  <button
                    type="button"
                    disabled={isAddingAll}
                    onClick={onAddAllToCart}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-deep-walnut px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-charcoal disabled:opacity-50"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{isAddingAll ? 'Adding...' : 'Add All to Cart'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={finalTour.openCompletion}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-deep-walnut"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Finish Experience</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
