import { useState } from 'react'
import { ChevronDown, ChevronUp, MapPin, Minus, Plus, Trash2 } from 'lucide-react'

export function SelectedFurnitureSummary({
  selectedItems,
  placementAreas = [],
  onAssignArea,
  onUpdateQuantity,
  onRemove,
  onClearAll,
  onAddPlacementArea,
}) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(true)

  return (
    <aside className="lg:sticky lg:top-[108px]">
      <div className="border border-charcoal/14 bg-beige/30">
        {/* Header / Mobile Collapse Toggle */}
        <button
          type="button"
          onClick={() => setIsMobileExpanded((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between border-b border-charcoal/12 px-5 py-4 text-left lg:cursor-default"
        >
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
              Selection Summary
            </p>
            <h4 className="mt-0.5 font-serif text-[1.45rem] font-normal text-charcoal">
              Selected Pieces ({selectedItems.length})
            </h4>
          </div>
          <span className="lg:hidden">
            {isMobileExpanded ? (
              <ChevronUp className="h-4 w-4 text-charcoal" />
            ) : (
              <ChevronDown className="h-4 w-4 text-charcoal" />
            )}
          </span>
        </button>

        {/* Body */}
        <div className={`${isMobileExpanded ? 'block' : 'hidden'} lg:block`}>
          {selectedItems.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="font-serif text-[1.25rem] text-charcoal">
                No pieces selected yet.
              </p>
              <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-charcoal/65">
                Choose one or more AUREVA pieces from the collection to compose
                your room.
              </p>
            </div>
          ) : (
            <div className="max-h-[460px] divide-y divide-charcoal/10 overflow-y-auto px-5">
              {selectedItems.map((item) => {
                const variantText = [item.selectedColor, item.selectedMaterial]
                  .filter(Boolean)
                  .join(' · ')

                return (
                  <div key={item.selectionKey} className="space-y-3 py-4">
                    <div className="flex gap-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden bg-white">
                        <img
                          src={item.referenceImageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-serif text-[1.1rem] leading-snug text-charcoal">
                            {item.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemove(item.selectionKey)}
                            aria-label={`Remove ${item.name}`}
                            className="shrink-0 cursor-pointer text-charcoal/50 transition-colors hover:text-deep-walnut"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        {variantText && (
                          <p className="mt-0.5 truncate font-sans text-[11px] text-charcoal/62">
                            {variantText}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() =>
                              onUpdateQuantity(item.selectionKey, item.quantity - 1)
                            }
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-charcoal/20 bg-cream text-charcoal hover:border-walnut"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[18px] text-center font-sans text-[12px] font-medium text-charcoal">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() =>
                              onUpdateQuantity(item.selectionKey, item.quantity + 1)
                            }
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-charcoal/20 bg-cream text-charcoal hover:border-walnut"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Placement Area Assignment */}
                    <div>
                      <label
                        htmlFor={`assign-${item.selectionKey}`}
                        className="flex items-center gap-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/62"
                      >
                        <MapPin className="h-3 w-3 text-walnut" strokeWidth={1.5} />
                        <span>Placement Area</span>
                      </label>
                      {placementAreas.length > 0 ? (
                        <select
                          id={`assign-${item.selectionKey}`}
                          value={item.placementAreaId || ''}
                          onChange={(event) =>
                            onAssignArea(
                              item.selectionKey,
                              event.target.value || null,
                            )
                          }
                          className="mt-1 h-8 w-full cursor-pointer border border-charcoal/18 bg-white px-2.5 font-sans text-[11.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                        >
                          <option value="">General room / Unassigned</option>
                          {placementAreas.map((area, idx) => (
                            <option
                              key={area.selectionId}
                              value={area.selectionId}
                            >
                              Area {idx + 1}: {area.areaName} ({area.furnitureType})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="mt-1 font-sans text-[11.5px] text-charcoal/58">
                          No placement area marked yet.
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Footer actions */}
          <div className="space-y-2 border-t border-charcoal/12 px-5 py-4">
            {placementAreas.length === 0 && (
              <button
                type="button"
                onClick={onAddPlacementArea}
                className="w-full cursor-pointer border border-walnut/45 bg-cream px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:border-deep-walnut"
              >
                + Mark a Placement Area
              </button>
            )}
            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="w-full cursor-pointer py-1 font-sans text-[10.5px] uppercase tracking-[0.16em] text-charcoal/62 underline-offset-4 hover:text-deep-walnut hover:underline"
              >
                Clear All Selections
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
