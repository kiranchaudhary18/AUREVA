import api from './api'

export async function fetchAccountOverview(config) {
  const { data } = await api.get('/account/overview', config)
  return data
}

export async function fetchAccountProfile(config) {
  const { data } = await api.get('/account/profile', config)
  return data
}

export async function updateAccountProfile(payload) {
  const { data } = await api.patch('/account/profile', payload)
  return data
}

export async function fetchAccountSettings(config) {
  const { data } = await api.get('/account/settings', config)
  return data
}

export async function updateAccountSettings(payload) {
  const { data } = await api.patch('/account/settings', payload)
  return data
}

export async function fetchAccountActivity(params = {}, config) {
  const { data } = await api.get('/account/activity', { params, ...config })
  return data
}
