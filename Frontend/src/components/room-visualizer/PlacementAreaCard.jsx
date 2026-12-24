import { Edit3, Trash2 } from 'lucide-react'
import { SELECTION_FURNITURE_TYPES } from '../../hooks/usePlacementSelection'
import { isValidSelection } from '../../utils/coordinateMapping'

export function PlacementAreaCard({
  selection,
  index,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
}) {
  const valid = isValidSelection(selection)

  const coordSummary =
    selection.selectionType === 'polygon'
      ? `Freeform · ${selection.coordinates?.points?.length || 0} pts`
      : `Rectangle · ${Math.round(selection.coordinates?.width || 0)}% × ${Math.round(selection.coordinates?.height || 0)}%`

  return (
    <article
      onClick={() => onSelect(selection.selectionId)}
      className={`border p-4 transition-colors duration-250 ${
        isActive
          ? 'border-deep-walnut bg-beige/45'
          : 'border-charcoal/14 bg-cream hover:border-walnut'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-sans text-[11px] font-semibold ${
              isActive
                ? 'bg-deep-walnut text-cream'
                : 'bg-charcoal text-cream'
            }`}
          >
            {index + 1}
          </span>
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-walnut">
              {coordSummary}
            </p>
            {!valid && (
              <p className="font-sans text-[11px] text-deep-walnut">
                Invalid area coordinates
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onSelect(selection.selectionId)
            }}
            aria-label={`Edit ${selection.areaName}`}
            title="Highlight & edit area"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal transition-colors hover:border-walnut"
          >
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onDelete(selection.selectionId)
            }}
            aria-label={`Delete ${selection.areaName}`}
            title="Delete area"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/45"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`area-name-${selection.selectionId}`}
            className="block font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/65"
          >
            Area Name
          </label>
          <input
            id={`area-name-${selection.selectionId}`}
            type="text"
            value={selection.areaName}
            maxLength={60}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) =>
              onUpdate(selection.selectionId, { areaName: event.target.value })
            }
            placeholder="e.g. Window corner"
            className="mt-1 h-9 w-full border border-charcoal/18 bg-white px-3 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`area-type-${selection.selectionId}`}
            className="block font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/65"
          >
            Furniture Type
          </label>
          <select
            id={`area-type-${selection.selectionId}`}
            value={selection.furnitureType}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) =>
              onUpdate(selection.selectionId, {
                furnitureType: event.target.value,
              })
            }
            className="mt-1 h-9 w-full cursor-pointer border border-charcoal/18 bg-white px-2.5 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
          >
            {SELECTION_FURNITURE_TYPES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label
          htmlFor={`area-note-${selection.selectionId}`}
          className="block font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/65"
        >
          Placement Note{' '}
          <span className="font-normal normal-case text-charcoal/45">
            (Optional)
          </span>
        </label>
        <input
          id={`area-note-${selection.selectionId}`}
          type="text"
          value={selection.placementInstructions}
          maxLength={200}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) =>
            onUpdate(selection.selectionId, {
              placementInstructions: event.target.value,
            })
          }
          placeholder="e.g. Facing the large window, warm wood finish"
          className="mt-1 h-9 w-full border border-charcoal/18 bg-white px-3 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
        />
      </div>
    </article>
  )
}
