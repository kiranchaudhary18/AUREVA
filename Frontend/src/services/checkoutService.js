import api from './api'

export async function fetchCheckoutSummary(payload) {
  const { data } = await api.post('/checkout/summary', payload)
  return data
}

export async function createPaymentOrder(payload) {
  const { data } = await api.post('/checkout/create-payment-order', payload)
  return data
}

export async function verifyPayment(payload) {
  const { data } = await api.post('/checkout/verify-payment', payload)
  return data
}

export async function placeCodOrder(payload) {
  const { data } = await api.post('/checkout/place-order', payload)
  return data
}
