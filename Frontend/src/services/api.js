import axios from 'axios'

const CONFIGURED_API_URL = import.meta.env.VITE_API_BASE_URL?.trim()
const BASE_URL =
  CONFIGURED_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api')

if (!CONFIGURED_API_URL && !import.meta.env.DEV && typeof console !== 'undefined') {
  console.warn(
    '[AUREVA] VITE_API_BASE_URL is not configured for this production build. Falling back to relative /api.',
  )
}

const SILENT_401_PATHS = new Set([
  '/auth/me',
  '/auth/login',
  '/auth/register',
  '/auth/logout',
])

const FRIENDLY_STATUS_MESSAGES = {
  401: 'Your session has expired. Please sign in again.',
  402: 'AI visualization quota is currently exhausted. Please try again later.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource could not be found.',
  422: 'Please review the highlighted fields and try again.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Something went wrong on our side. Please try again shortly.',
  502: 'A required service is temporarily unavailable. Please try again shortly.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
  504: 'The request timed out while waiting for the server. Please try again.',
}

export function extractApiError(error, fallbackMessage = 'Request failed. Please try again.') {
  if (error?.normalized?.message) return error.normalized.message

  const fieldErrors = error?.response?.data?.errors
  if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
    const detailedMessages = fieldErrors
      .map((item) => item?.message || item?.reason)
      .filter(Boolean)
    if (detailedMessages.length > 0) {
      return detailedMessages.join(' • ')
    }
  }

  const serverMessage = error?.response?.data?.message
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage
  }
  const status = error?.response?.status
  if (status && FRIENDLY_STATUS_MESSAGES[status]) {
    return FRIENDLY_STATUS_MESSAGES[status]
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.'
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the AUREVA server. Please check your connection.'
  }
  return fallbackMessage
}

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status || 0
    const requestUrl = String(error?.config?.url || '')
    const errors = error?.response?.data?.errors || null
    const message = extractApiError(error)

    error.normalized = {
      status,
      message,
      errors,
      isNetworkError: !error?.response,
    }

    if (
      status === 401 &&
      typeof window !== 'undefined' &&
      !SILENT_401_PATHS.has(requestUrl)
    ) {
      window.dispatchEvent(
        new CustomEvent('aureva:session-expired', {
          detail: { message },
        }),
      )
    }

    return Promise.reject(error)
  },
)

export default api
