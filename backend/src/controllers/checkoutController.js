import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  calculateCheckoutSummary,
  createCheckoutPaymentOrder,
  handleRazorpayWebhook,
  placeCodOrder,
  verifyAndFinalizePayment,
} from '../services/checkoutService.js'
import { serializeOrder } from '../services/orderService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getCheckoutSummary = asyncHandler(async (req, res) => {
  const summary = await calculateCheckoutSummary(req.authUserId, req.body)
  const { _internal, ...publicSummary } = summary

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Checkout summary calculated successfully',
    data: { summary: publicSummary },
  })
})

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const paymentOrder = await createCheckoutPaymentOrder(req.authUserId, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Payment order initialized successfully',
    data: paymentOrder,
  })
})

export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await verifyAndFinalizePayment(req.authUserId, req.body)

  res.status(result.alreadyProcessed ? HTTP_STATUS.OK : HTTP_STATUS.CREATED).json({
    success: true,
    message: result.alreadyProcessed
      ? 'Payment was already verified and order exists'
      : result.stockConflict
        ? 'Payment verified. Some items require stock review by our team.'
        : 'Payment verified and order placed successfully',
    data: {
      order: serializeOrder(result.order),
      alreadyProcessed: result.alreadyProcessed,
      stockConflict: Boolean(result.stockConflict),
    },
  })
})

export const placeOrderCod = asyncHandler(async (req, res) => {
  const order = await placeCodOrder(req.authUserId, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Order placed successfully with Cash on Delivery',
    data: {
      order: serializeOrder(order),
    },
  })
})

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const result = await handleRazorpayWebhook(req.body, req.headers)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.duplicate
      ? 'Webhook event already processed'
      : 'Webhook event processed successfully',
    data: result,
  })
})
