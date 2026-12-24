import api from './api'

export async function fetchWishlist(config) {
  const { data } = await api.get('/wishlist', config)
  return data
}

export async function checkWishlistProduct(productId, config) {
  const { data } = await api.get(
    `/wishlist/check/${encodeURIComponent(productId)}`,
    config,
  )
  return data
}

export async function addWishlistItem(productId) {
  const { data } = await api.post('/wishlist/items', { productId })
  return data
}

export async function removeWishlistItem(productId) {
  const { data } = await api.delete(
    `/wishlist/items/${encodeURIComponent(productId)}`,
  )
  return data
}

export async function clearWishlistRequest() {
  const { data } = await api.delete('/wishlist')
  return data
}

export async function moveWishlistItemToCart(productId, payload = {}) {
  const { data } = await api.post(
    `/wishlist/items/${encodeURIComponent(productId)}/move-to-cart`,
    payload,
  )
  return data
}

export async function mergeGuestWishlist(items) {
  const { data } = await api.post('/wishlist/merge-guest', { items })
  return data
}
