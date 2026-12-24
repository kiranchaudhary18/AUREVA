import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  cancelMyOrder,
  getAllOrdersAdmin,
  getMyOrderDetail,
  getMyOrders,
  getOrderDetailAdmin,
  patchOrderStatusAdmin,
  patchPaymentStatusAdmin,
} from '../controllers/orderController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  cancelOrderSchema,
  listAdminOrdersQuerySchema,
  listOrdersQuerySchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from '../validators/orderValidators.js'

const router = Router()

router.use(requireAuth)

router.get('/', validateQuery(listOrdersQuerySchema), getMyOrders)
router.get('/:orderId', getMyOrderDetail)
router.post('/:orderId/cancel', validate(cancelOrderSchema), cancelMyOrder)

export const adminOrderRoutes = Router()

adminOrderRoutes.use(requireAuth, requireRole(USER_ROLES.ADMIN))

adminOrderRoutes.get('/', validateQuery(listAdminOrdersQuerySchema), getAllOrdersAdmin)
adminOrderRoutes.get('/:orderId', getOrderDetailAdmin)
adminOrderRoutes.patch(
  '/:orderId/status',
  validate(updateOrderStatusSchema),
  patchOrderStatusAdmin,
)
adminOrderRoutes.patch(
  '/:orderId/payment-status',
  validate(updatePaymentStatusSchema),
  patchPaymentStatusAdmin,
)

export default router
