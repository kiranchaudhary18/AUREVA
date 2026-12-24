import { Edit3 } from 'lucide-react'
import {
  FURNITURE_TO_ADD_OPTIONS,
  ROOM_TYPES,
} from '../../data/roomVisualizerData'

export function DesignSummary({
  roomType,
  furnitureTypes = [],
  interiorStyle,
  colorPreference,
  placementInstructions,
  placementAreaCount = 0,
  selectedFurnitureCount = 0,
  onEditPreferences,
}) {
  const roomLabel =
    ROOM_TYPES.find((r) => r.id === roomType)?.label || 'Not selected'
  const furnitureLabels = furnitureTypes
    .map((id) => FURNITURE_TO_ADD_OPTIONS.find((opt) => opt.id === id)?.label)
    .filter(Boolean)

  return (
    <section className="border border-charcoal/12 bg-cream p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-charcoal/12 pb-5">
        <div>
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-walnut">
            Design Summary
          </p>
          <h4 className="mt-1 font-serif text-[1.75rem] font-normal text-charcoal">
            Your Curated Direction
          </h4>
        </div>

        <button
          type="button"
          onClick={onEditPreferences}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
        >
          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Edit Preferences</span>
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 font-sans text-[13.5px] sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Room Type
          </dt>
          <dd className="mt-1 text-charcoal">{roomLabel}</dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Interior Style
          </dt>
          <dd className="mt-1 text-charcoal">
            {interiorStyle || 'No Preference'}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Color Palette
          </dt>
          <dd className="mt-1 text-charcoal">
            {colorPreference || 'No Preference'}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Placement Areas
          </dt>
          <dd className="mt-1 text-charcoal">
            {placementAreaCount}{' '}
            {placementAreaCount === 1 ? 'area marked' : 'areas marked'}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Selected Furniture
          </dt>
          <dd className="mt-1 text-charcoal">
            {selectedFurnitureCount}{' '}
            {selectedFurnitureCount === 1 ? 'piece selected' : 'pieces selected'}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Furniture Focus
          </dt>
          <dd className="mt-1 text-charcoal">
            {furnitureLabels.length > 0
              ? furnitureLabels.join(', ')
              : 'Not specified'}
          </dd>
        </div>
      </dl>

      {placementInstructions?.trim() && (
        <div className="mt-6 border-t border-charcoal/10 pt-5">
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-walnut">
            Placement Instructions
          </p>
          <p className="mt-2 max-w-3xl font-sans text-[13.5px] leading-relaxed text-charcoal/80">
            {placementInstructions}
          </p>
        </div>
      )}
    </section>
  )
}
