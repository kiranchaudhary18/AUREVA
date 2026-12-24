import api from './api'

export async function fetchAddresses(config) {
  const { data } = await api.get('/addresses', config)
  return data
}

export async function fetchAddressById(id, config) {
  const { data } = await api.get(`/addresses/${encodeURIComponent(id)}`, config)
  return data
}

export async function createAddress(payload) {
  const { data } = await api.post('/addresses', payload)
  return data
}

export async function updateAddress(id, payload) {
  const { data } = await api.patch(`/addresses/${encodeURIComponent(id)}`, payload)
  return data
}

export async function deleteAddress(id) {
  const { data } = await api.delete(`/addresses/${encodeURIComponent(id)}`)
  return data
}

export async function setDefaultAddress(id) {
  const { data } = await api.patch(`/addresses/${encodeURIComponent(id)}/default`)
  return data
}
