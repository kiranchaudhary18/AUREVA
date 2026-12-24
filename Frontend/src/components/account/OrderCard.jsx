import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

const STATUS_STYLES = {
  'Order Placed': 'border-walnut/40 bg-beige/60 text-deep-walnut',
  Processing: 'border-walnut/60 bg-beige text-charcoal',
  Shipped: 'border-deep-walnut bg-deep-walnut text-cream',
  Delivered: 'border-charcoal bg-charcoal text-cream',
  Cancelled: 'border-charcoal/25 bg-cream text-charcoal/65',
}

export function OrderCard({ order, index = 0 }) {
  const itemCount = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
  const thumbnails = order.items.slice(0, 4)
  const extraCount = Math.max(0, order.items.length - 4)

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.2), ease: [0.22, 1, 0.36, 1] }}
      className="border border-charcoal/12 bg-cream p-5 transition-colors duration-300 hover:border-charcoal/28 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-charcoal/10 pb-4">
        <div>
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
            Order Reference
          </p>
          <h3 className="mt-1 font-serif text-[1.4rem] font-normal text-charcoal">
            {order.reference}
          </h3>
          <p className="mt-0.5 font-sans text-[12px] text-charcoal/62">
            Placed on {order.placedAt} &bull; {itemCount}{' '}
            {itemCount === 1 ? 'product' : 'products'}
          </p>
        </div>

        <span
          className={`border px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] ${
            STATUS_STYLES[order.status] || STATUS_STYLES['Order Placed']
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        {/* Thumbnails */}
        <div className="flex items-center gap-2.5">
          {thumbnails.map((item) => (
            <div
              key={item.variantKey || item.id}
              className="h-14 w-14 shrink-0 overflow-hidden border border-charcoal/10 bg-white sm:h-16 sm:w-16"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
          {extraCount > 0 && (
            <span className="flex h-14 w-14 items-center justify-center border border-charcoal/12 bg-beige/40 font-sans text-[12px] text-charcoal sm:h-16 sm:w-16">
              +{extraCount}
            </span>
          )}
        </div>

        {/* Total & Action */}
        <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
          <div className="sm:text-right">
            <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-charcoal/55">
              Total
            </p>
            <p className="font-sans text-[16px] font-medium text-charcoal">
              {formatINR(order.total)}
            </p>
          </div>

          <Link
            to={`/account/orders/${encodeURIComponent(order.reference)}`}
            className="group inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
          >
            <span>View Details</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
