import api from './api'

export async function registerRequest(payload) {
  const { data } = await api.post('/auth/register', payload)
  return data
}

export async function loginRequest(payload) {
  const { data } = await api.post('/auth/login', payload)
  return data
}

export async function logoutRequest() {
  const { data } = await api.post('/auth/logout')
  return data
}

export async function fetchCurrentUser(config) {
  const { data } = await api.get('/auth/me', config)
  return data
}

export async function updateAuthProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload)
  return data
}

export async function changePasswordRequest(payload) {
  const { data } = await api.patch('/auth/change-password', payload)
  return data
}

export async function forgotPasswordRequest(payload) {
  const { data } = await api.post('/auth/forgot-password', payload)
  return data
}

export async function resetPasswordRequest(payload) {
  const { data } = await api.post('/auth/reset-password', payload)
  return data
}
