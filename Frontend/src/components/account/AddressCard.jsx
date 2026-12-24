import { motion } from 'framer-motion'
import { Check, MapPin, Pencil, Trash2 } from 'lucide-react'

export function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`flex h-full flex-col justify-between border bg-cream p-6 transition-colors ${
        address.isDefault
          ? 'border-deep-walnut/50'
          : 'border-charcoal/12 hover:border-charcoal/28'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-walnut">
            <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.45} />
            <span className="font-sans text-[10.5px] uppercase tracking-[0.2em]">
              {address.isDefault ? 'Default Address' : 'Saved Address'}
            </span>
          </div>

          {address.isDefault && (
            <span className="inline-flex items-center gap-1 bg-deep-walnut px-2.5 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
              <Check className="h-3 w-3" strokeWidth={2} />
              <span>Default</span>
            </span>
          )}
        </div>

        <h3 className="mt-4 font-serif text-[1.4rem] font-normal text-charcoal">
          {address.fullName}
        </h3>

        <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/76">
          {address.building}, {address.street}
          {address.landmark ? `, ${address.landmark}` : ''}
          <br />
          {address.city}, {address.state} &ndash; {address.pinCode}
          <br />
          {address.country}
        </p>

        <p className="mt-3 font-sans text-[12.5px] text-charcoal/65">
          {address.phone}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-charcoal/10 pt-4">
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:text-deep-walnut"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.45} />
          <span>Edit</span>
        </button>

        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address.id)}
            className="cursor-pointer font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:text-charcoal"
          >
            Set Default
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete(address)}
          aria-label={`Delete address for ${address.fullName}`}
          className="ml-auto inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/55 transition-colors hover:text-deep-walnut"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.45} />
          <span>Delete</span>
        </button>
      </div>
    </motion.article>
  )
}
