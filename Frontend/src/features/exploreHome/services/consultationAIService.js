import api, { extractApiError } from '../../../services/api'
import { normalizeProduct } from '../../../utils/apiAdapters'

/**
 * Backend-integrated AI Consultation service (Step 10).
 * Connects solely to `POST /api/ai/consultation` via the shared Axios instance.
 * Zero LLM API keys or secrets ever touch frontend code.
 */
export const CONSULTATION_AI_MODE = 'backend-api'

export async function sendConsultationMessage({
  message,
  preferences = {},
  homeType = '',
  currentRoom = null,
  history = [],
  signal,
} = {}) {
  const cleanMessage = String(message || '').trim()
  if (!cleanMessage) {
    return {
      ok: false,
      error: 'Please enter a message for the consultant.',
    }
  }

  try {
    const response = await api.post(
      '/ai/consultation',
      {
        message: cleanMessage,
        homeType: homeType || '',
        interiorStyle: preferences.interiorStyle || null,
        furnitureCategories: Array.isArray(preferences.furnitureCategories)
          ? preferences.furnitureCategories
          : [],
        budgetRange: preferences.budgetRange || null,
        colorPreferences: Array.isArray(preferences.colorPreferences)
          ? preferences.colorPreferences
          : [],
        specialRequirements: Array.isArray(preferences.specialRequirements)
          ? preferences.specialRequirements
          : [],
        currentRoom: currentRoom || null,
        history: (Array.isArray(history) ? history : []).slice(-8).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || '').slice(0, 500),
        })),
      },
      {
        timeout: 18000,
        signal,
      },
    )

    const payload = response?.data?.data || {}
    const normalizedRecs = Array.isArray(payload.recommendations)
      ? payload.recommendations.map(normalizeProduct).filter(Boolean)
      : []

    return {
      ok: true,
      mode: CONSULTATION_AI_MODE,
      reply: String(payload.reply || ''),
      detectedIntent: payload.detectedIntent || 'general_help',
      updatedPreferences: payload.updatedPreferences || {},
      suggestedCategories: Array.isArray(payload.suggestedCategories)
        ? payload.suggestedCategories
        : [],
      recommendedRoom: payload.recommendedRoom || null,
      needsClarification: Boolean(payload.needsClarification),
      recommendations: normalizedRecs,
      providerUsed: payload.providerUsed || 'catalog-assistant',
      degraded: Boolean(payload.degraded),
    }
  } catch (err) {
    if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
      return { ok: false, canceled: true }
    }
    return {
      ok: false,
      error: extractApiError(
        err,
        'Our consultant is briefly unavailable. Please try again or continue using the options below.',
      ),
    }
  }
}

/**
 * Fetches an AI-generated (or template fallback) consultation summary from the backend
 * grounded strictly in MongoDB Product records (Step 16).
 */
export async function fetchConsultationSummary(payload, { signal } = {}) {
  try {
    const response = await api.post('/ai/consultation-summary', payload, {
      timeout: 18000,
      signal,
    })
    return {
      ok: true,
      data: response?.data?.data || null,
    }
  } catch (err) {
    if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
      return { ok: false, canceled: true }
    }
    return {
      ok: false,
      error: extractApiError(
        err,
        'Live AI summary is temporarily unavailable; displaying a template summary.',
      ),
    }
  }
}

/**
 * Downloads the AUREVA Design & Product Selection Summary PDF from the backend.
 */
export async function downloadConsultationSummaryPdf(payload) {
  try {
    const response = await api.post('/ai/consultation-summary/pdf', payload, {
      responseType: 'blob',
      timeout: 20000,
    })
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'AUREVA-Dream-Home-Summary.pdf'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    return { ok: true }
  } catch (err) {
    return {
      ok: false,
      error: extractApiError(
        err,
        'Could not generate the summary PDF right now. Please try again.',
      ),
    }
  }
}
