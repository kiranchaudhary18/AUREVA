import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  cancelUserOrder,
  getAdminOrderById,
  getUserOrderById,
  listAdminOrders,
  listUserOrders,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
} from '../services/orderService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getMyOrders = asyncHandler(async (req, res) => {
  const result = await listUserOrders(req.authUserId, req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Orders fetched successfully',
    data: result,
  })
})

export const getMyOrderDetail = asyncHandler(async (req, res) => {
  const order = await getUserOrderById(req.authUserId, req.params.orderId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Order fetched successfully',
    data: { order },
  })
})

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await cancelUserOrder(
    req.authUserId,
    req.params.orderId,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message:
      order.paymentStatus === 'refund-pending'
        ? 'Order cancelled. Your refund has been marked as pending.'
        : 'Order cancelled successfully',
    data: { order },
  })
})

export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const result = await listAdminOrders(req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Orders fetched successfully',
    data: result,
  })
})

export const getOrderDetailAdmin = asyncHandler(async (req, res) => {
  const order = await getAdminOrderById(req.params.orderId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Order fetched successfully',
    data: { order },
  })
})

export const patchOrderStatusAdmin = asyncHandler(async (req, res) => {
  const order = await updateAdminOrderStatus(
    req.params.orderId,
    req.body,
    req.authUserId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Order status updated successfully',
    data: { order },
  })
})

export const patchPaymentStatusAdmin = asyncHandler(async (req, res) => {
  const order = await updateAdminPaymentStatus(
    req.params.orderId,
    req.body,
    req.authUserId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Payment status updated successfully',
    data: { order },
  })
})
