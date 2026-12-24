import api from './api'

export async function fetchProductReviews(productId, params = {}, config) {
  const { data } = await api.get(
    `/reviews/product/${encodeURIComponent(productId)}`,
    { params, ...config },
  )
  return data
}

export async function fetchProductReviewSummary(productId, config) {
  const { data } = await api.get(
    `/reviews/product/${encodeURIComponent(productId)}/summary`,
    config,
  )
  return data
}

export async function submitReview(payload) {
  const { data } = await api.post('/reviews', payload)
  return data
}

export async function updateReview(reviewId, payload) {
  const { data } = await api.patch(
    `/reviews/${encodeURIComponent(reviewId)}`,
    payload,
  )
  return data
}

export async function deleteReview(reviewId) {
  const { data } = await api.delete(`/reviews/${encodeURIComponent(reviewId)}`)
  return data
}
