import { Eye, Heart, MoveHorizontal, Trash2 } from 'lucide-react'
import { toCloudinaryThumbnailUrl } from '../../utils/roomImageUtils'

export function DesignVersionCard({
  version,
  isActive = false,
  onView,
  onCompare,
  onToggleFavourite,
  onDelete,
}) {
  return (
    <article
      className={`flex h-full flex-col border bg-cream transition-colors ${
        isActive ? 'border-deep-walnut' : 'border-charcoal/12 hover:border-walnut'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige/40">
        {version.imageUrl ? (
          <img
            src={toCloudinaryThumbnailUrl(version.imageUrl, 560)}
            alt={`Design version ${version.versionNumber}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-sans text-[12px] text-charcoal/55">
            Preview unavailable
          </div>
        )}
        <span className="absolute left-3 top-3 bg-charcoal/82 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-cream">
          V{version.versionNumber}
        </span>
        <button
          type="button"
          onClick={() => onToggleFavourite?.(version.id)}
          aria-label={
            version.isFavourite
              ? 'Remove version from favourites'
              : 'Save version as favourite'
          }
          className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-cream/50 bg-charcoal/60 text-cream transition-colors hover:bg-deep-walnut"
        >
          <Heart
            className="h-3.5 w-3.5"
            strokeWidth={1.6}
            fill={version.isFavourite ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-walnut">
          {version.style || 'Custom Look'}
        </p>
        <h5 className="mt-1 font-serif text-[1.15rem] text-charcoal">
          Version {version.versionNumber}
        </h5>
        <p className="mt-1 line-clamp-1 font-sans text-[11.5px] text-charcoal/62">
          {version.furnitureSummary || `${version.furnitureCount || 0} pieces`}
        </p>
        {version.createdAt && (
          <p className="mt-1 font-sans text-[11px] text-charcoal/50">
            {version.createdAt}
          </p>
        )}

        <div className="mt-auto flex items-center gap-1.5 pt-4">
          <button
            type="button"
            onClick={() => onView?.(version)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 border border-charcoal/20 bg-white px-2.5 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
          >
            <Eye className="h-3 w-3" />
            <span>View</span>
          </button>
          <button
            type="button"
            onClick={() => onCompare?.(version)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 border border-charcoal/20 bg-white px-2.5 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
          >
            <MoveHorizontal className="h-3 w-3" />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(version)}
            aria-label={`Delete version ${version.versionNumber}`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/20 bg-white text-deep-walnut hover:border-deep-walnut"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}
