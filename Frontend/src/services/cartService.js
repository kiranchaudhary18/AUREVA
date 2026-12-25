import api from './api'

export async function fetchCart(config) {
  const { data } = await api.get('/cart', config)
  return data
}

export async function addCartItem(payload) {
  const { data } = await api.post('/cart/items', payload)
  return data
}

export async function updateCartItem(itemId, payload) {
  const { data } = await api.patch(`/cart/items/${encodeURIComponent(itemId)}`, payload)
  return data
}

export async function removeCartItem(itemId) {
  const { data } = await api.delete(`/cart/items/${encodeURIComponent(itemId)}`)
  return data
}

export async function clearCartRequest() {
  const { data } = await api.delete('/cart')
  return data
}

export async function mergeGuestCart(items) {
  const { data } = await api.post('/cart/merge-guest', { items })
  return data
}

export async function bulkAddCartItems(items) {
  const { data } = await api.post('/cart/bulk-add', { items })
  return data
}
