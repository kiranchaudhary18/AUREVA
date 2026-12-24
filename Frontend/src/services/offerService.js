import api from './api'

export async function fetchOffers(params = {}, config) {
  const { data } = await api.get('/offers', { params, ...config })
  return data
}

export async function fetchFeaturedOffers(limit = 6, config) {
  const { data } = await api.get('/offers/featured', {
    params: { limit },
    ...config,
  })
  return data
}

export async function fetchOfferBySlug(slug, config) {
  const { data } = await api.get(`/offers/${encodeURIComponent(slug)}`, config)
  return data
}

export async function fetchOfferProducts(slug, params = {}, config) {
  const { data } = await api.get(
    `/offers/${encodeURIComponent(slug)}/products`,
    { params, ...config },
  )
  return data
}
