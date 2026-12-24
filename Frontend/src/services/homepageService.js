import api from './api'

export async function fetchHomepageContent(config) {
  const { data } = await api.get('/homepage', config)
  return data
}

export async function fetchHomepageHotspots(params = {}, config) {
  const { data } = await api.get('/homepage/hotspots', { params, ...config })
  return data
}

export async function fetchHomepageSection(sectionKey, config) {
  const { data } = await api.get(
    `/homepage/sections/${encodeURIComponent(sectionKey)}`,
    config,
  )
  return data
}
