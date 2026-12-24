import api from './api'

export async function fetchOrders(params = {}, config) {
  const { data } = await api.get('/orders', { params, ...config })
  return data
}

export async function fetchOrderById(orderId, config) {
  const { data } = await api.get(`/orders/${encodeURIComponent(orderId)}`, config)
  return data
}

export async function cancelOrder(orderId, payload = {}) {
  const { data } = await api.post(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    payload,
  )
  return data
}
