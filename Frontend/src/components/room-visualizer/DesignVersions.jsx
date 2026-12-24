import { Layers } from 'lucide-react'
import { DesignVersionCard } from './DesignVersionCard'

export function DesignVersions({
  versions = [],
  activeVersionId = null,
  onViewVersion,
  onCompareVersion,
  onToggleFavourite,
  onDeleteVersion,
}) {
  return (
    <section className="border border-charcoal/12 bg-cream p-6 sm:p-8">
      <div className="border-b border-charcoal/12 pb-5">
        <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-walnut">
          Design Versions
        </p>
        <h4 className="mt-1 font-serif text-[1.9rem] font-normal text-charcoal">
          Explore Different Looks
        </h4>
        <p className="mt-1.5 font-sans text-[13.5px] text-charcoal/70">
          Compare generated variations side by side once the AI visualization
          service is connected.
        </p>
      </div>

      {versions.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center border border-walnut/40 bg-beige/35 text-deep-walnut">
            <Layers className="h-5 w-5" strokeWidth={1.35} />
          </div>
          <p className="mt-4 font-serif text-[1.45rem] text-charcoal">
            No generated versions yet.
          </p>
          <p className="mt-2 max-w-md font-sans text-[13px] leading-relaxed text-charcoal/65">
            Generated design versions will appear here so you can review,
            compare, favourite, or remove looks from your history.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {versions.map((version) => (
            <DesignVersionCard
              key={version.id}
              version={version}
              isActive={version.id === activeVersionId}
              onView={onViewVersion}
              onCompare={onCompareVersion}
              onToggleFavourite={onToggleFavourite}
              onDelete={onDeleteVersion}
            />
          ))}
        </div>
      )}
    </section>
  )
}
