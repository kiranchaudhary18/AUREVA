import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, Search, X } from 'lucide-react'
import { ORDER_STATUSES } from '../../utils/accountStorage'
import { OrderCard } from './OrderCard'

export function OrderList({ orders }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredOrders = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false
      }
      if (trimmed) {
        return String(order.reference || '').toLowerCase().includes(trimmed)
      }
      return true
    })
  }, [orders, query, statusFilter])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border border-charcoal/12 bg-beige/20 p-6 sm:p-9"
    >
      <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
            Order History
          </p>
          <h2 className="mt-1 font-serif text-[1.95rem] font-normal text-charcoal">
            My Orders ({orders.length})
          </h2>
        </div>

        {/* Search & Status Filter */}
        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal/45"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference..."
                aria-label="Search orders by reference"
                className="h-10 w-full border border-charcoal/20 bg-white pl-9 pr-8 font-sans text-[12.5px] text-charcoal placeholder:text-charcoal/45 focus:border-deep-walnut focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-charcoal/50 hover:text-charcoal"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
              className="h-10 cursor-pointer border border-charcoal/20 bg-white px-3 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Orders List or Empty State */}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
            <Package className="h-6 w-6" strokeWidth={1.25} />
          </div>
          <h3 className="mt-5 font-serif text-2xl font-normal text-charcoal">
            No orders placed yet.
          </h3>
          <p className="mt-2 max-w-sm font-sans text-[13.5px] text-charcoal/68">
            Orders completed through checkout will appear here automatically.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
          >
            Explore Collection
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-14 text-center">
          <p className="font-serif text-2xl text-charcoal">
            No matching orders found.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setStatusFilter('all')
            }}
            className="mt-4 cursor-pointer font-sans text-[11.5px] uppercase tracking-[0.18em] text-deep-walnut underline underline-offset-4 hover:text-charcoal"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((order, idx) => (
            <OrderCard key={order.reference} order={order} index={idx} />
          ))}
        </div>
      )}
    </motion.div>
  )
}
