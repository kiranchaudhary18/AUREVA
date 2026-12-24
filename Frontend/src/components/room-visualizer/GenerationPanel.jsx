import { AlertCircle, Info, Sparkles } from 'lucide-react'

export function GenerationPanel({
  roomImage,
  selectedFurnitureCount = 0,
  placementAreaCount = 0,
  interiorStyle = '',
  isGenerating = false,
  validationError = '',
  devNoticeMessage = '',
  devNoticeVisible = false,
  onGenerate,
}) {
  return (
    <section className="border border-charcoal/14 bg-beige/32 p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {roomImage?.previewUrl && (
            <div className="h-24 w-32 shrink-0 overflow-hidden border border-charcoal/14 bg-cream">
              <img
                src={roomImage.previewUrl}
                alt="Selected room thumbnail"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div>
            <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-walnut">
              AI Preview Preparation
            </p>
            <h4 className="mt-1 font-serif text-[1.95rem] font-normal leading-tight text-charcoal">
              Ready to Reimagine Your Room?
            </h4>
            <p className="mt-2 max-w-xl font-sans text-[13.5px] leading-relaxed text-charcoal/76">
              Your room and furniture selections are ready. Generate a
              personalized preview to explore how your chosen pieces could
              transform your space.
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 font-sans text-[11.5px] text-charcoal/72">
              <span>
                <strong className="font-medium text-charcoal">
                  {selectedFurnitureCount}
                </strong>{' '}
                {selectedFurnitureCount === 1 ? 'piece' : 'pieces'} selected
              </span>
              <span>&bull;</span>
              <span>
                <strong className="font-medium text-charcoal">
                  {placementAreaCount}
                </strong>{' '}
                placement {placementAreaCount === 1 ? 'area' : 'areas'}
              </span>
              <span>&bull;</span>
              <span>
                Style:{' '}
                <strong className="font-medium text-charcoal">
                  {interiorStyle || 'No Preference'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerate}
          className="inline-flex h-13 shrink-0 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.5} />
          <span>{isGenerating ? 'Generating Preview...' : 'Generate Room Preview'}</span>
        </button>
      </div>

      {validationError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 border border-deep-walnut/45 bg-cream px-4 py-3.5 font-sans text-[13px] text-deep-walnut"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{validationError}</span>
        </div>
      )}

      {devNoticeVisible && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 border border-walnut/50 bg-cream px-5 py-4"
        >
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-deep-walnut"
            strokeWidth={1.5}
          />
          <div>
            <p className="font-serif text-[1.2rem] text-charcoal">
              Preview Service Status
            </p>
            <p className="mt-1 font-sans text-[13.5px] leading-relaxed text-charcoal/78">
              {devNoticeMessage ||
                'AI room visualization will be available once the AI service is connected. Your room photo, placement areas, and selected furniture remain preserved.'}
            </p>
          </div>
        </div>
      )}

      <p className="mt-5 border-t border-charcoal/10 pt-4 font-sans text-[11.5px] text-charcoal/60">
        AI-generated room previews are visual suggestions. Actual product
        appearance, dimensions, colors and placement may vary.
      </p>
    </section>
  )
}
