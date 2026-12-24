import {
  ArrowRight,
  BedDouble,
  Check,
  Home,
  Laptop,
  Sofa,
  UtensilsCrossed,
} from 'lucide-react'
import {
  COLOR_PREFERENCES,
  FURNITURE_TO_ADD_OPTIONS,
  INTERIOR_STYLES,
  ROOM_TYPES,
} from '../../data/roomVisualizerData'

const ROOM_ICON_MAP = {
  sofa: Sofa,
  bed: BedDouble,
  utensils: UtensilsCrossed,
  laptop: Laptop,
  home: Home,
}

export function RoomDescriptionInput({
  roomType,
  onSelectRoomType,
  furnitureTypes,
  onToggleFurnitureType,
  placementInstructions,
  onChangeInstructions,
  interiorStyle,
  onSelectStyle,
  colorPreference,
  onSelectColor,
  hasRoomImage,
  canContinue,
  onContinue,
}) {
  const missingItems = []
  if (!hasRoomImage) missingItems.push('upload a room photo')
  if (!roomType) missingItems.push('choose a room type')
  if (furnitureTypes.length === 0) missingItems.push('select at least one furniture type')

  return (
    <div className="space-y-8 border border-charcoal/12 bg-beige/25 p-6 sm:p-8">
      <div className="border-b border-charcoal/12 pb-5">
        <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
          Design Preferences
        </p>
        <h3 className="mt-1.5 font-serif text-[1.9rem] font-normal leading-tight text-charcoal">
          Tailor Your Vision
        </h3>
      </div>

      {/* A. Room Type */}
      <fieldset>
        <legend className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/75">
          A. Select Room Type *
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ROOM_TYPES.map((room) => {
            const Icon = ROOM_ICON_MAP[room.icon] || Home
            const isSelected = roomType === room.id
            return (
              <button
                key={room.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectRoomType(room.id)}
                className={`flex cursor-pointer flex-col items-start gap-2.5 border p-3.5 text-left transition-all duration-250 ${
                  isSelected
                    ? 'border-deep-walnut bg-deep-walnut text-cream'
                    : 'border-charcoal/16 bg-cream text-charcoal hover:border-walnut'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isSelected ? 'text-beige' : 'text-walnut'}`}
                  strokeWidth={1.45}
                />
                <span className="font-sans text-[12px] font-medium leading-tight">
                  {room.label}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* B. Furniture to Add (Multi-select) */}
      <fieldset>
        <legend className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/75">
          B. What Would You Like to Add? *
        </legend>
        <p className="mt-1 font-sans text-[12px] text-charcoal/60">
          Select one or more pieces.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {FURNITURE_TO_ADD_OPTIONS.map((option) => {
            const isSelected = furnitureTypes.includes(option.id)
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleFurnitureType(option.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 font-sans text-[12px] transition-colors duration-250 ${
                  isSelected
                    ? 'border-charcoal bg-charcoal text-cream'
                    : 'border-charcoal/18 bg-white text-charcoal/85 hover:border-walnut'
                }`}
              >
                {isSelected && <Check className="h-3 w-3" strokeWidth={2.2} />}
                <span>{option.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* C. Placement Instructions */}
      <div>
        <label
          htmlFor="visualizer-placement-instructions"
          className="block font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/75"
        >
          C. Placement Instructions
        </label>
        <textarea
          id="visualizer-placement-instructions"
          rows={3}
          maxLength={600}
          value={placementInstructions}
          onChange={(event) => onChangeInstructions(event.target.value)}
          placeholder="Example: I want a comfortable beige sofa near the large window, with a wooden coffee table in front of it..."
          className="mt-2.5 w-full resize-y border border-charcoal/20 bg-white p-3.5 font-sans text-[13.5px] leading-relaxed text-charcoal placeholder:text-charcoal/42 transition-colors focus:border-deep-walnut focus:outline-none"
        />
        <p className="mt-1 text-right font-sans text-[11px] text-charcoal/50">
          {placementInstructions.length}/600
        </p>
      </div>

      {/* D. Interior Style */}
      <fieldset>
        <legend className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/75">
          D. Interior Style
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTERIOR_STYLES.map((style) => {
            const isSelected = interiorStyle === style
            return (
              <button
                key={style}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStyle(style)}
                className={`cursor-pointer border px-3.5 py-2 font-sans text-[12px] transition-colors duration-250 ${
                  isSelected
                    ? 'border-deep-walnut bg-beige/75 font-medium text-charcoal'
                    : 'border-charcoal/16 bg-cream text-charcoal/80 hover:border-walnut'
                }`}
              >
                {style}
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* E. Color Preference */}
      <fieldset>
        <legend className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-charcoal/75">
          E. Color Preference
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {COLOR_PREFERENCES.map((color) => {
            const isSelected = colorPreference === color
            return (
              <button
                key={color}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectColor(color)}
                className={`cursor-pointer border px-3.5 py-2 font-sans text-[12px] transition-colors duration-250 ${
                  isSelected
                    ? 'border-deep-walnut bg-beige/75 font-medium text-charcoal'
                    : 'border-charcoal/16 bg-cream text-charcoal/80 hover:border-walnut'
                }`}
              >
                {color}
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* Validation Hint & Primary CTA */}
      <div className="border-t border-charcoal/12 pt-6">
        {!canContinue && missingItems.length > 0 && (
          <p className="mb-3 font-sans text-[12px] text-deep-walnut">
            To continue, please {missingItems.join(', ')}.
          </p>
        )}

        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className="group inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Continue to Placement Selection</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        </button>
      </div>
    </div>
  )
}
