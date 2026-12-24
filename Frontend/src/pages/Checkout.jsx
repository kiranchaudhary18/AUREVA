import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react'
import { AddressForm } from '../components/checkout/AddressForm'
import { BillingAddress } from '../components/checkout/BillingAddress'
import { CheckoutProgress } from '../components/checkout/CheckoutProgress'
import { DeliveryOptions } from '../components/checkout/DeliveryOptions'
import { OrderConfirmModal } from '../components/checkout/OrderConfirmModal'
import { OrderReview } from '../components/checkout/OrderReview'
import { PaymentMethods } from '../components/checkout/PaymentMethods'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import {
  calculateDeliveryCharge,
  EMPTY_ADDRESS,
  getDeliveryOptionById,
} from '../data/deliveryOptions'
import { useAuth } from '../hooks/useAuth'
import { unlockBodyScroll } from '../hooks/useScrollState'
import { useStore } from '../hooks/useStore'
import { createAddress, fetchAddresses } from '../services/addressService'
import { extractApiError } from '../services/api'
import {
  createPaymentOrder,
  fetchCheckoutSummary,
  placeCodOrder,
  verifyPayment,
} from '../services/checkoutService'
import { validateAddress } from '../utils/addressValidation'
import {
  normalizeAddress,
  normalizeOrder,
  toBackendAddressPayload,
} from '../utils/apiAdapters'
import { loadRazorpayScript } from '../utils/loadRazorpay'

export function Checkout() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const {
    cartItems,
    cartTotals,
    appliedCoupon,
    isCartSyncing,
    syncAuthenticatedStore,
    showToast,
  } = useStore()
  const formTopRef = useRef(null)

  const payableItems = useMemo(
    () => cartItems.filter((item) => item.inStock !== false),
    [cartItems],
  )

  const [deliveryAddress, setDeliveryAddress] = useState(EMPTY_ADDRESS)
  const [deliveryErrors, setDeliveryErrors] = useState({})
  const [savedBackendAddressId, setSavedBackendAddressId] = useState(null)
  const [backendSummary, setBackendSummary] = useState(null)
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState(['online'])
  const [saveAddress, setSaveAddress] = useState(true)

  const [sameAsDelivery, setSameAsDelivery] = useState(true)
  const [billingAddress, setBillingAddress] = useState(EMPTY_ADDRESS)
  const [billingErrors, setBillingErrors] = useState({})

  const [selectedDelivery, setSelectedDelivery] = useState('standard')
  const [deliveryOptionError, setDeliveryOptionError] = useState('')
  const [selectedPayment, setSelectedPayment] = useState('online')

  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formBannerError, setFormBannerError] = useState('')
  const [pendingVerification, setPendingVerification] = useState(null)

  // Prefill default saved address from backend when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setSavedBackendAddressId(null)
      setBackendSummary(null)
      setAvailablePaymentMethods(['online'])
      setSelectedPayment('online')
      return undefined
    }
    const controller = new AbortController()
    let active = true

    async function loadSaved() {
      try {
        const res = await fetchAddresses({ signal: controller.signal })
        if (!active) return
        const list = res?.data?.addresses || []
        const def = list.find((a) => a.isDefault) || list[0]
        if (def) {
          const normalized = normalizeAddress(def)
          setDeliveryAddress((prev) => ({
            ...prev,
            ...normalized,
            email: user?.email || prev.email || '',
          }))
          setSavedBackendAddressId(def.id)
        } else if (user) {
          setDeliveryAddress((prev) => ({
            ...prev,
            fullName: prev.fullName || user.fullName || '',
            email: prev.email || user.email || '',
            phone: prev.phone || user.phone || '',
          }))
        }
      } catch {
        // Leave editable form open
      }
    }

    loadSaved()
    return () => {
      active = false
      controller.abort()
    }
  }, [isAuthenticated, user])

  // Fetch authoritative backend checkout summary when authenticated & address ID ready
  useEffect(() => {
    if (
      !isAuthenticated ||
      isCartSyncing ||
      !savedBackendAddressId ||
      payableItems.length === 0
    ) {
      return undefined
    }
    let active = true

    async function loadSummary() {
      try {
        const res = await fetchCheckoutSummary({
          addressId: savedBackendAddressId,
          deliveryMethod: selectedDelivery,
          paymentMethod: selectedPayment,
        })
        if (!active) return
        const summary = res?.data?.summary
        if (summary) {
          setBackendSummary(summary)
          const methods = summary.availablePaymentMethods || []
          if (methods.length > 0) {
            setAvailablePaymentMethods(methods)
            if (!methods.includes(selectedPayment)) {
              setSelectedPayment(methods[0])
            }
          }
        }
      } catch {
        // Summary refreshes cleanly on submit
      }
    }

    loadSummary()
    return () => {
      active = false
    }
  }, [
    isAuthenticated,
    isCartSyncing,
    savedBackendAddressId,
    selectedDelivery,
    selectedPayment,
    payableItems.length,
  ])

  const activeDeliveryOption = getDeliveryOptionById(selectedDelivery)
  const deliveryCharge =
    backendSummary?.pricing?.shippingCharge ??
    calculateDeliveryCharge(selectedDelivery, cartTotals.subtotal)
  const finalTotal =
    backendSummary?.pricing?.grandTotal ??
    Math.max(0, cartTotals.subtotal - cartTotals.couponDiscount + deliveryCharge)

  // Clear banner error once user starts fixing fields (unless payment verification retry is pending)
  useEffect(() => {
    if (
      formBannerError &&
      !pendingVerification &&
      Object.keys(deliveryErrors).length === 0 &&
      Object.keys(billingErrors).length === 0 &&
      !deliveryOptionError
    ) {
      setFormBannerError('')
    }
  }, [
    deliveryErrors,
    billingErrors,
    deliveryOptionError,
    formBannerError,
    pendingVerification,
  ])

  const handleDeliveryChange = (field, value) => {
    setDeliveryAddress((prev) => ({ ...prev, [field]: value }))
    if (field !== 'email' && savedBackendAddressId) {
      setSavedBackendAddressId(null)
    }
    if (deliveryErrors[field]) {
      setDeliveryErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleBillingChange = (field, value) => {
    setBillingAddress((prev) => ({ ...prev, [field]: value }))
    if (billingErrors[field]) {
      setBillingErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSelectDelivery = (optionId) => {
    setSelectedDelivery(optionId)
    setDeliveryOptionError('')
  }

  const runPaymentVerification = async (verificationPayload) => {
    setIsSubmitting(true)
    setFormBannerError('')
    try {
      const verifyRes = await verifyPayment(verificationPayload)
      const verifiedOrder = normalizeOrder(verifyRes?.data?.order)
      setPendingVerification(null)
      await syncAuthenticatedStore()
      showToast('Payment verified and order confirmed!')
      navigate(
        `/order-confirmation?order=${encodeURIComponent(verifiedOrder.orderNumber)}`,
        {
          replace: true,
          state: { order: verifiedOrder },
        },
      )
    } catch (err) {
      unlockBodyScroll()
      setPendingVerification(verificationPayload)
      setFormBannerError(
        extractApiError(
          err,
          'Payment was received by Razorpay, but server verification failed. Please click Retry Verification below instead of paying again.',
        ),
      )
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } finally {
      unlockBodyScroll()
      setIsSubmitting(false)
    }
  }

  const handlePlaceOrderClick = () => {
    if (isSubmitting) return

    if (payableItems.length === 0) {
      setFormBannerError('Your cart has no available items to order.')
      return
    }

    if (pendingVerification) {
      setFormBannerError(
        'A previous payment is awaiting verification. Please click Retry Verification above before placing a new order.',
      )
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    if (!availablePaymentMethods.includes(selectedPayment)) {
      setFormBannerError('Selected payment method is currently unavailable.')
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    const nextDeliveryErrors = validateAddress(deliveryAddress)
    const nextBillingErrors = sameAsDelivery
      ? {}
      : validateAddress(billingAddress)
    const nextDeliveryOptErr = selectedDelivery
      ? ''
      : 'Please choose a delivery method.'

    setDeliveryErrors(nextDeliveryErrors)
    setBillingErrors(nextBillingErrors)
    setDeliveryOptionError(nextDeliveryOptErr)

    const hasErrors =
      Object.keys(nextDeliveryErrors).length > 0 ||
      Object.keys(nextBillingErrors).length > 0 ||
      Boolean(nextDeliveryOptErr)

    if (hasErrors) {
      setFormBannerError(
        'Please review and complete the highlighted required fields.',
      )
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    setFormBannerError('')
    setIsConfirmOpen(true)
  }

  const handlePlaceOrder = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    setFormBannerError('')

    try {
      if (!payableItems.every((item) => item._fromApi)) {
        await syncAuthenticatedStore()
        throw new Error(
          'Your cart is still syncing with your account. Please review your items and try again.',
        )
      }

      let addressId = savedBackendAddressId
      if (!addressId) {
        const addrRes = await createAddress(
          toBackendAddressPayload({
            ...deliveryAddress,
            isDefault: saveAddress,
          }),
        )
        addressId = addrRes?.data?.address?.id
        if (!addressId) {
          throw new Error('Unable to save your delivery address. Please try again.')
        }
        setSavedBackendAddressId(addressId)
      }

      if (selectedPayment === 'online') {
        const orderRes = await createPaymentOrder({
          addressId,
          deliveryMethod: selectedDelivery,
        })
        const paymentData = orderRes?.data
        if (!paymentData?.keyId || !paymentData?.razorpayOrderId) {
          throw new Error('Payment gateway could not initialize. Please try again.')
        }

        const loaded = await loadRazorpayScript()
        if (!loaded || !window.Razorpay) {
          throw new Error(
            'Unable to load Razorpay Checkout. Please check your internet connection and try again.',
          )
        }

        setIsConfirmOpen(false)
        const rzp = new window.Razorpay({
          key: paymentData.keyId,
          amount: paymentData.amount,
          currency: paymentData.currency,
          name: 'AUREVA – Furniture & Living',
          description: 'Order Payment',
          order_id: paymentData.razorpayOrderId,
          prefill: {
            name: deliveryAddress.fullName || user?.fullName || '',
            email: deliveryAddress.email || user?.email || '',
            contact: deliveryAddress.phone || user?.phone || '',
          },
          theme: { color: '#684B38' },
          handler: async (response) => {
            await runPaymentVerification({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              checkoutReference: paymentData.checkoutReference,
            })
          },
          modal: {
            ondismiss: () => {
              unlockBodyScroll()
              setIsSubmitting(false)
              showToast('Payment cancelled. Your cart has been preserved.')
            },
          },
        })

        rzp.on('payment.failed', (resp) => {
          unlockBodyScroll()
          setIsSubmitting(false)
          const reason =
            resp?.error?.description ||
            resp?.error?.reason ||
            'Payment failed. Your cart has been preserved so you can try again.'
          setFormBannerError(reason)
          showToast('Payment failed. Your cart has been preserved.')
        })

        rzp.open()
        return
      }

      // Cash on Delivery live backend order (only active when backend ENABLE_COD=true)
      const codRes = await placeCodOrder({
        addressId,
        deliveryMethod: selectedDelivery,
      })
      const confirmedOrder = normalizeOrder(codRes?.data?.order)
      await syncAuthenticatedStore()
      setIsConfirmOpen(false)
      setIsSubmitting(false)
      showToast('Order placed successfully!')
      navigate(
        `/order-confirmation?order=${encodeURIComponent(confirmedOrder.orderNumber)}`,
        {
          replace: true,
          state: { order: confirmedOrder },
        },
      )
    } catch (err) {
      setIsConfirmOpen(false)
      setIsSubmitting(false)
      setFormBannerError(
        extractApiError(err, 'Unable to finalize your order. Please try again.'),
      )
    }
  }

  // Wait for guest cart merge / account cart sync right after login/signup redirect
  if (isCartSyncing) {
    return <PageLoader label="Preparing your checkout..." />
  }

  // Guard: Empty cart cannot proceed to checkout
  if (payableItems.length === 0) {
    return (
      <section className="flex flex-1 items-center bg-cream py-24 sm:py-32">
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-xl border border-charcoal/12 bg-beige/30 px-8 py-16 text-center sm:px-12"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.3} />
            </div>
            <p className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Checkout
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
              Your cart is currently empty.
            </h1>
            <p className="mx-auto mt-4 max-w-md font-sans text-[14px] leading-relaxed text-charcoal/72">
              Add at least one available piece to your cart before proceeding to
              checkout.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
              >
                Explore Shop
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>View Cart</span>
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>
    )
  }

  return (
    <div className="bg-cream">
      {/* Progress Bar Header */}
      <div className="border-b border-charcoal/10 bg-beige/30 py-7">
        <Container>
          <CheckoutProgress currentStep={2} />
        </Container>
      </div>

      <section ref={formTopRef} className="scroll-mt-24 py-12 sm:py-16 lg:py-20">
        <Container>
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3 border-b border-charcoal/12 pb-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
                Step 2 of 3
              </p>
              <h1 className="mt-2 font-serif text-[2.4rem] font-normal leading-[1.08] text-charcoal sm:text-[3.05rem]">
                Complete Your Order
              </h1>
              <p className="mt-3 max-w-xl font-sans text-[14.5px] leading-relaxed text-charcoal/74">
                Just a few details between you and a more beautiful space.
              </p>
            </div>

            <Link
              to="/cart"
              className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/75 transition-colors hover:text-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Return to Cart</span>
            </Link>
          </motion.div>

          {/* Validation / Payment Banner */}
          {formBannerError && (
            <div
              role="alert"
              className="mt-8 flex flex-col gap-3 border border-deep-walnut/45 bg-beige/55 px-5 py-3.5 font-sans text-[13px] text-deep-walnut sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{formBannerError}</span>
              {pendingVerification && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => runPaymentVerification(pendingVerification)}
                  className="shrink-0 cursor-pointer border border-deep-walnut bg-charcoal px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut disabled:opacity-55"
                >
                  {isSubmitting ? 'Verifying...' : 'Retry Verification'}
                </button>
              )}
            </div>
          )}

          {/* Two-Column Checkout Grid */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            {/* Left Column: Forms & Options */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-10 lg:col-span-7 xl:col-span-8"
            >
              {/* Delivery Address */}
              <div>
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-walnut">
                  Recipient
                </p>
                <h2 className="mt-2 font-serif text-[1.85rem] font-normal text-charcoal">
                  Delivery Address
                </h2>

                <div className="mt-6">
                  <AddressForm
                    prefix="delivery"
                    values={deliveryAddress}
                    errors={deliveryErrors}
                    onChange={handleDeliveryChange}
                  />
                </div>

                {/* Save Address Checkbox */}
                <label className="mt-6 inline-flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(event) => setSaveAddress(event.target.checked)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                      saveAddress
                        ? 'border-deep-walnut bg-deep-walnut text-cream'
                        : 'border-charcoal/30 bg-white'
                    }`}
                  >
                    {saveAddress && <Check className="h-3 w-3" strokeWidth={2.2} />}
                  </span>
                  <span className="font-sans text-[13px] text-charcoal/85">
                    Save this address as my default in My Account
                  </span>
                </label>
              </div>

              {/* Delivery Options */}
              <DeliveryOptions
                selectedOption={selectedDelivery}
                onSelect={handleSelectDelivery}
                subtotal={cartTotals.subtotal}
                error={deliveryOptionError}
              />

              {/* Billing Address */}
              <BillingAddress
                sameAsDelivery={sameAsDelivery}
                onToggleSame={setSameAsDelivery}
                values={billingAddress}
                errors={billingErrors}
                onChange={handleBillingChange}
              />

              {/* Payment UI */}
              <PaymentMethods
                selectedMethod={selectedPayment}
                onSelect={setSelectedPayment}
                availableMethods={availablePaymentMethods}
              />
            </motion.div>

            {/* Right Column: Sticky Order Review */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 xl:col-span-4"
            >
              <OrderReview
                items={payableItems}
                mrpTotal={cartTotals.mrpTotal}
                subtotal={cartTotals.subtotal}
                productDiscount={cartTotals.productDiscount}
                couponDiscount={cartTotals.couponDiscount}
                appliedCoupon={appliedCoupon}
                deliveryCharge={deliveryCharge}
                deliveryLabel={activeDeliveryOption.label}
                total={finalTotal}
                onPlaceOrder={handlePlaceOrderClick}
                isSubmitting={isSubmitting}
              />
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Final Confirmation Summary Modal */}
      <OrderConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handlePlaceOrder}
        isSubmitting={isSubmitting}
        customerName={deliveryAddress.fullName}
        deliveryAddress={deliveryAddress}
        deliveryOption={activeDeliveryOption}
        itemCount={payableItems.reduce((sum, i) => sum + i.quantity, 0)}
        total={finalTotal}
        paymentMethod={selectedPayment}
      />
    </div>
  )
}
