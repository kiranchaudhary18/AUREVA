import api from './api'

export async function fetchProducts(params = {}, config) {
  const { data } = await api.get('/products', { params, ...config })
  return data
}

export async function fetchFeaturedProducts(limit = 8, config) {
  const { data } = await api.get('/products/featured', {
    params: { limit },
    ...config,
  })
  return data
}

export async function fetchNewArrivals(limit = 4, config) {
  const { data } = await api.get('/products/new-arrivals', {
    params: { limit },
    ...config,
  })
  return data
}

export async function fetchProductBySlug(slug, config) {
  const { data } = await api.get(`/products/${encodeURIComponent(slug)}`, config)
  return data
}

export async function fetchRelatedProducts(slug, limit = 4, config) {
  const { data } = await api.get(
    `/products/${encodeURIComponent(slug)}/related`,
    { params: { limit }, ...config },
  )
  return data
}
