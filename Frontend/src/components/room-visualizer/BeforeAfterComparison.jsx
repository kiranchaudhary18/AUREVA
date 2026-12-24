import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'

/**
 * Interactive Before/After comparison slider.
 * Strictly refuses to simulate a comparison when no real generated image exists
 * (never renders the same image on both sides).
 */
export function BeforeAfterComparison({
  originalImageUrl,
  generatedImageUrl = null,
  originalAlt = 'Original room photo',
  generatedAlt = 'AI generated room preview',
}) {
  const [splitPercent, setSplitPercent] = useState(50)

  if (!generatedImageUrl || generatedImageUrl === originalImageUrl) {
    return (
      <section className="border border-charcoal/12 bg-beige/22 p-8 text-center sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-walnut/40 bg-cream text-deep-walnut">
          <MoveHorizontal className="h-5 w-5" strokeWidth={1.4} />
        </div>
        <h4 className="mt-4 font-serif text-[1.55rem] font-normal text-charcoal">
          Before &amp; After Comparison
        </h4>
        <p className="mx-auto mt-2 max-w-md font-sans text-[13.5px] leading-relaxed text-charcoal/68">
          Interactive side-by-side comparison becomes available once a real AI
          room preview has been generated.
        </p>
      </section>
    )
  }

  return (
    <section className="border border-charcoal/12 bg-cream">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 px-5 py-3.5">
        <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-walnut">
          Before &amp; After Comparison
        </p>
        <p className="font-sans text-[11.5px] text-charcoal/62">
          Drag slider or use arrow keys
        </p>
      </div>

      <div className="relative aspect-[16/10] w-full select-none overflow-hidden bg-beige/40">
        {/* After (Generated) */}
        <img
          src={generatedImageUrl}
          alt={generatedAlt}
          draggable={false}
          className="h-full w-full object-contain"
        />

        {/* Before (Original) clipped cleanly */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={originalImageUrl}
            alt={originalAlt}
            draggable={false}
            className="h-full w-full object-contain"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 bg-charcoal/78 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-cream">
          Before
        </span>
        <span className="pointer-events-none absolute right-4 top-4 bg-deep-walnut/90 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-cream">
          After
        </span>

        {/* Divider line & handle */}
        <div
          aria-hidden="true"
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-cream shadow-[0_0_0_1px_rgba(41,37,31,0.45)]"
        >
          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream bg-deep-walnut text-cream shadow-md">
            <MoveHorizontal className="h-4 w-4" strokeWidth={1.6} />
          </div>
        </div>

        {/* Accessible native range overlay */}
        <input
          type="range"
          min={0}
          max={100}
          value={splitPercent}
          onChange={(event) => setSplitPercent(Number(event.target.value))}
          aria-label="Compare original room and generated preview"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </section>
  )
}
