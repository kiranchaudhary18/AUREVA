import api from './api'

export async function submitContactInquiry(payload) {
  const { data } = await api.post('/contact', payload)
  return data
}
