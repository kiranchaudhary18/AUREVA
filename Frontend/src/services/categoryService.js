import api from './api'

export async function fetchCategories(params = {}, config) {
  const { data } = await api.get('/categories', { params, ...config })
  return data
}

export async function fetchCategoryBySlug(slug, config) {
  const { data } = await api.get(`/categories/${encodeURIComponent(slug)}`, config)
  return data
}

export async function fetchCategoryProducts(slug, params = {}, config) {
  const { data } = await api.get(
    `/categories/${encodeURIComponent(slug)}/products`,
    { params, ...config },
  )
  return data
}
