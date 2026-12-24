import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Package } from 'lucide-react'
import { OrderTimeline } from '../components/account/OrderTimeline'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import { useStore } from '../hooks/useStore'
import { extractApiError } from '../services/api'
import { cancelOrder, fetchOrderById } from '../services/orderService'
import { findOrderById } from '../utils/accountStorage'
import { normalizeOrder } from '../utils/apiAdapters'
import { formatINR } from '../utils/formatCurrency'

export function OrderDetails() {
  const { orderId } = useParams()
  const { showToast } = useStore()
  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadOrder() {
      setIsLoading(true)
      try {
        const res = await fetchOrderById(orderId, { signal: controller.signal })
        if (!active) return
        if (res?.data?.order) {
          setOrder(normalizeOrder(res.data.order))
        } else {
          setOrder(findOrderById(orderId))
        }
      } catch {
        if (active) setOrder(findOrderById(orderId))
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadOrder()
    return () => {
      active = false
      controller.abort()
    }
  }, [orderId])

  const handleCancelOrder = async () => {
    if (!order || isCancelling || !order._fromApi) return
    setIsCancelling(true)
    try {
      const res = await cancelOrder(order.id, { reason: 'Cancelled by customer' })
      if (res?.data?.order) {
        setOrder(normalizeOrder(res.data.order))
      }
      showToast(res?.message || 'Order cancelled successfully')
    } catch (err) {
      showToast(extractApiError(err, 'Unable to cancel this order.'))
    } finally {
      setIsCancelling(false)
    }
  }

  if (isLoading) {
    return <PageLoader label="Loading order details..." />
  }

  if (!order) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 sm:py-36">
        <Container className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-walnut/35 bg-beige/35 text-deep-walnut">
            <Package className="h-6 w-6" strokeWidth={1.3} />
          </div>
          <p className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            Order Lookup
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
            Order Not Found
          </h1>
          <p className="mx-auto mt-4 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/72">
            We couldn&apos;t locate an order matching reference{' '}
            <span className="font-medium text-charcoal">{orderId}</span> in your
            local demo history.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/account?tab=orders"
              className="inline-flex items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to My Orders</span>
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
            >
              Browse Shop
            </Link>
          </div>
        </Container>
      </section>
    )
  }

  const addr = order.deliveryAddress
  const formattedAddress = addr
    ? [
        addr.building,
        addr.street,
        addr.landmark,
        `${addr.city}, ${addr.state} – ${addr.pinCode}`,
        addr.country,
      ]
        .filter(Boolean)
        .join(', ')
    : 'Not available'

  return (
    <div className="bg-cream py-12 sm:py-16 lg:py-20">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl"
        >
          <Link
            to="/account?tab=orders"
            className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/72 transition-colors hover:text-deep-walnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to My Orders</span>
          </Link>

          {/* Header */}
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-charcoal/12 pb-7">
            <div>
              <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                Frontend Demo Order
              </p>
              <h1 className="mt-2 font-serif text-[2.3rem] font-normal text-charcoal sm:text-[2.9rem]">
                {order.reference}
              </h1>
              <p className="mt-1 font-sans text-[13px] text-charcoal/65">
                Placed on {order.placedAt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="border border-deep-walnut/45 bg-beige/55 px-4 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
                {order.status}
              </span>
              {order._fromApi && order.canCancel && (
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelOrder}
                  className="cursor-pointer border border-charcoal/25 bg-cream px-4 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-deep-walnut hover:text-deep-walnut disabled:opacity-60"
                >
                  {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>

          {/* Order Progress Timeline */}
          <div className="mt-8 border border-charcoal/12 bg-beige/25 p-6 sm:p-8">
            <h2 className="mb-6 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              Order Progress
            </h2>
            <OrderTimeline status={order.status} />
          </div>

          {/* Delivery & Payment Info */}
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="border border-charcoal/12 bg-cream p-6">
              <div className="flex items-center gap-2 text-deep-walnut">
                <MapPin className="h-4 w-4" strokeWidth={1.45} />
                <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em]">
                  Delivery Address
                </h2>
              </div>
              <p className="mt-3 font-serif text-xl text-charcoal">
                {order.customerName}
              </p>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-charcoal/74">
                {formattedAddress}
              </p>
              {addr?.phone && (
                <p className="mt-2 font-sans text-[12.5px] text-charcoal/62">
                  {addr.phone}
                </p>
              )}
            </div>

            <div className="border border-charcoal/12 bg-cream p-6">
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
                Method &amp; Payment
              </h2>
              <dl className="mt-4 space-y-3 font-sans text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/60">Delivery Method</dt>
                  <dd className="text-right font-medium text-charcoal">
                    {order.deliveryMethod?.label || 'Standard Delivery'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/60">Estimated Window</dt>
                  <dd className="text-right text-charcoal">
                    {order.deliveryMethod?.estimate || '7–14 business days'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/60">Payment Method</dt>
                  <dd className="text-right text-charcoal">
                    {order.paymentMethod || 'Cash on Delivery'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Purchased Items & Summary */}
          <div className="mt-8 border border-charcoal/12 bg-cream p-6 sm:p-8">
            <h2 className="border-b border-charcoal/12 pb-4 font-serif text-[1.65rem] font-normal text-charcoal">
              Purchased Pieces
            </h2>

            <ul className="divide-y divide-charcoal/10">
              {order.items.map((item) => {
                const variant = [
                  item.selectedColor,
                  item.selectedMaterial,
                  item.selectedSize,
                ]
                  .filter(Boolean)
                  .join(' · ')

                return (
                  <li
                    key={item.variantKey || item.id}
                    className="flex items-center gap-4 py-5"
                  >
                    <Link
                      to={`/product/${item.id}`}
                      className="h-20 w-20 shrink-0 overflow-hidden bg-white"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.id}`}
                        className="font-serif text-[1.28rem] text-charcoal transition-colors hover:text-deep-walnut"
                      >
                        {item.name}
                      </Link>
                      {variant && (
                        <p className="mt-0.5 font-sans text-[11.5px] text-charcoal/60">
                          {variant}
                        </p>
                      )}
                      <p className="mt-1 font-sans text-[12px] text-charcoal/68">
                        Qty: {item.quantity} &times; {formatINR(item.price)}
                      </p>
                    </div>

                    <p className="shrink-0 font-sans text-[14.5px] font-medium text-charcoal">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </li>
                )
              })}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-charcoal/12 pt-5 font-sans text-[13.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/72">Subtotal</dt>
                <dd className="text-charcoal">
                  {formatINR(
                    order.productDiscount > 0
                      ? order.mrpTotal
                      : order.subtotal,
                  )}
                </dd>
              </div>
              {order.productDiscount > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/72">Discount</dt>
                  <dd className="text-deep-walnut">
                    &minus;{formatINR(order.productDiscount)}
                  </dd>
                </div>
              )}
              {order.couponDiscount > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/72">
                    Coupon ({order.couponCode})
                  </dt>
                  <dd className="text-deep-walnut">
                    &minus;{formatINR(order.couponDiscount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/72">Delivery</dt>
                <dd className="text-charcoal">
                  {order.deliveryCharge === 0
                    ? 'Free'
                    : formatINR(order.deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-charcoal/12 pt-4 font-medium text-charcoal">
                <dt className="font-serif text-[1.45rem] font-normal">
                  Final Total
                </dt>
                <dd className="text-[16px]">{formatINR(order.total)}</dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </Container>
    </div>
  )
}
