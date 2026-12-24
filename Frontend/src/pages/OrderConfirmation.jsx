import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, PackageCheck, Truck } from 'lucide-react'
import { CheckoutProgress } from '../components/checkout/CheckoutProgress'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import { fetchOrderById } from '../services/orderService'
import { normalizeOrder } from '../utils/apiAdapters'
import { formatINR } from '../utils/formatCurrency'

export function OrderConfirmation() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const orderRef = searchParams.get('order') || location.state?.order?.orderNumber || ''

  const [order, setOrder] = useState(location.state?.order || null)
  const [isLoading, setIsLoading] = useState(Boolean(orderRef))
  const [loadError, setLoadError] = useState('')

  // Always verify & load authoritative order from backend (supports refresh cleanly)
  useEffect(() => {
    if (!orderRef) {
      setIsLoading(false)
      return undefined
    }

    const controller = new AbortController()
    let active = true

    async function loadVerifiedOrder() {
      setIsLoading(true)
      setLoadError('')
      try {
        const res = await fetchOrderById(orderRef, { signal: controller.signal })
        if (!active) return
        if (res?.data?.order) {
          setOrder(normalizeOrder(res.data.order))
        }
      } catch {
        if (!active) return
        if (!location.state?.order) {
          setLoadError(
            'We could not verify this order for your account. Check your order history inside My Account.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadVerifiedOrder()
    return () => {
      active = false
      controller.abort()
    }
  }, [orderRef, location.state?.order])

  if (isLoading) {
    return <PageLoader label="Loading your confirmed order..." />
  }

  if (!order) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 sm:py-36">
        <Container className="text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            Order Confirmation
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
            No Confirmed Order Found
          </h1>
          <p className="mx-auto mt-5 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/72">
            {loadError ||
              'Complete checkout to view your verified order confirmation here.'}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/account?tab=orders"
              className="inline-flex items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
            >
              View My Orders
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-charcoal"
            >
              Continue Shopping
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
    <div className="bg-cream">
      {/* Progress Bar — Step 3 Active */}
      <div className="border-b border-charcoal/10 bg-beige/30 py-7">
        <Container>
          <CheckoutProgress currentStep={3} />
        </Container>
      </div>

      <section className="py-14 sm:py-20 lg:py-24">
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl"
          >
            {/* Header Card */}
            <div className="border border-charcoal/12 bg-beige/35 px-7 py-12 text-center sm:px-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center border border-deep-walnut/35 bg-cream text-deep-walnut">
                <CheckCircle2 className="h-8 w-8" strokeWidth={1.3} />
              </div>

              <p className="mt-6 inline-flex items-center gap-2 bg-charcoal/10 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
                Order Confirmed &bull; {order.paymentStatus}
              </p>

              <h1 className="mt-4 font-serif text-[2.4rem] font-normal leading-tight text-charcoal sm:text-[3.1rem]">
                Thank You for Choosing AUREVA!
              </h1>

              <p className="mx-auto mt-3 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/76">
                Your order has been verified and recorded securely. You can
                track its status anytime from your account.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-charcoal/12 pt-6 text-center sm:grid-cols-3">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                    Order Number
                  </p>
                  <p className="mt-1 font-sans text-[13.5px] font-medium tracking-[0.06em] text-charcoal">
                    {order.orderNumber || order.reference}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                    Order Date
                  </p>
                  <p className="mt-1 font-sans text-[13.5px] text-charcoal">
                    {order.placedAt}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                    Payment Method
                  </p>
                  <p className="mt-1 font-sans text-[13.5px] text-charcoal">
                    {order.paymentMethod}
                  </p>
                </div>
              </div>
            </div>

            {/* Recipient & Delivery Details */}
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="border border-charcoal/12 bg-cream p-6">
                <div className="flex items-center gap-2 text-deep-walnut">
                  <PackageCheck className="h-4 w-4" strokeWidth={1.45} />
                  <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em]">
                    Delivery Address
                  </h2>
                </div>
                <p className="mt-4 font-serif text-xl text-charcoal">
                  {addr?.fullName || order.customerName}
                </p>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/74">
                  {formattedAddress}
                </p>
              </div>

              <div className="border border-charcoal/12 bg-cream p-6">
                <div className="flex items-center gap-2 text-deep-walnut">
                  <Truck className="h-4 w-4" strokeWidth={1.45} />
                  <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em]">
                    Delivery &amp; Status
                  </h2>
                </div>
                <p className="mt-4 font-serif text-xl text-charcoal">
                  {order.deliveryMethod?.label || 'Standard Delivery'}
                </p>
                <p className="mt-2 font-sans text-[13px] text-deep-walnut">
                  Status: {order.status}
                </p>
                <p className="mt-1 font-sans text-[12px] text-charcoal/62">
                  Payment Status: <span className="capitalize">{order.paymentStatus}</span>
                </p>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="mt-8 border border-charcoal/12 bg-cream p-6 sm:p-8">
              <h2 className="border-b border-charcoal/12 pb-4 font-serif text-[1.6rem] font-normal text-charcoal">
                Ordered Pieces
              </h2>

              <ul className="divide-y divide-charcoal/10">
                {(order.items || []).map((item) => {
                  const variant = [
                    item.selectedColor,
                    item.selectedMaterial,
                    item.selectedSize,
                  ]
                    .filter(Boolean)
                    .join(' · ')

                  return (
                    <li
                      key={`${item.id}-${variant}`}
                      className="flex items-center gap-4 py-5"
                    >
                      <div className="h-18 w-18 shrink-0 overflow-hidden bg-white">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-[1.25rem] text-charcoal">
                          {item.name}
                        </p>
                        {variant && (
                          <p className="mt-0.5 font-sans text-[11.5px] text-charcoal/60">
                            {variant}
                          </p>
                        )}
                        <p className="mt-1 font-sans text-[12px] text-charcoal/65">
                          Qty: {item.quantity} &times; {formatINR(item.price)}
                        </p>
                      </div>
                      <p className="shrink-0 font-sans text-[14px] font-medium text-charcoal">
                        {formatINR(item.finalItemTotal ?? item.price * item.quantity)}
                      </p>
                    </li>
                  )
                })}
              </ul>

              <dl className="mt-4 space-y-2.5 border-t border-charcoal/12 pt-5 font-sans text-[13.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/72">Subtotal</dt>
                  <dd className="text-charcoal">{formatINR(order.subtotal)}</dd>
                </div>
                {order.discountTotal > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-charcoal/72">Discount</dt>
                    <dd className="text-deep-walnut">
                      &minus;{formatINR(order.discountTotal)}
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
                {order.taxAmount > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-charcoal/72">Tax</dt>
                    <dd className="text-charcoal">{formatINR(order.taxAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 border-t border-charcoal/12 pt-4 text-[16px] font-medium text-charcoal">
                  <dt className="font-serif text-[1.45rem] font-normal">
                    Total Order Amount
                  </dt>
                  <dd>{formatINR(order.total)}</dd>
                </div>
              </dl>
            </div>

            {/* CTAs */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/account?tab=orders"
                className="group inline-flex items-center gap-2.5 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>View My Orders</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center justify-center border border-charcoal/25 px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-charcoal"
              >
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>
    </div>
  )
}
