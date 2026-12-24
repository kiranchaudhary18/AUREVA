import { Router } from 'express'
import {
  createPaymentOrder,
  getCheckoutSummary,
  placeOrderCod,
  verifyPayment,
} from '../controllers/checkoutController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  checkoutSummarySchema,
  createPaymentOrderSchema,
  placeCodOrderSchema,
  verifyPaymentSchema,
} from '../validators/checkoutValidators.js'

const router = Router()

router.use(requireAuth)

router.post('/summary', validate(checkoutSummarySchema), getCheckoutSummary)
router.post(
  '/create-payment-order',
  validate(createPaymentOrderSchema),
  createPaymentOrder,
)
router.post('/verify-payment', validate(verifyPaymentSchema), verifyPayment)
router.post('/place-order', validate(placeCodOrderSchema), placeOrderCod)

export default router
