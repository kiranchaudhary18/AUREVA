import api from './api'

export async function fetchCollections(params = {}, config) {
  const { data } = await api.get('/collections', { params, ...config })
  return data
}

export async function fetchFeaturedCollections(limit = 6, config) {
  const { data } = await api.get('/collections/featured', {
    params: { limit },
    ...config,
  })
  return data
}

export async function fetchCollectionBySlug(slug, config) {
  const { data } = await api.get(`/collections/${encodeURIComponent(slug)}`, config)
  return data
}

export async function fetchCollectionProducts(slug, params = {}, config) {
  const { data } = await api.get(
    `/collections/${encodeURIComponent(slug)}/products`,
    { params, ...config },
  )
  return data
}
