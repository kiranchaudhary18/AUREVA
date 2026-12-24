import { HTTP_STATUS } from '../../../constants/httpStatus.js'
import { ApiError } from '../../../utils/ApiError.js'

/**
 * Normalizes AI provider and preparation errors into safe ApiError instances.
 * Never exposes provider API keys, internal URLs, or stack traces.
 */
export function normalizeAIError(err, context = {}) {
  if (err instanceof ApiError) {
    return err
  }

  const rawCode = String(err?.code || err?.error?.code || '').toLowerCase()
  const status = Number(err?.status || err?.statusCode || 0)
  const provider = context.provider || 'ai'

  if (rawCode.includes('timeout') || rawCode === 'etimedout' || status === 504) {
    return new ApiError(
      504,
      `The ${provider} visualization service timed out. Please try again.`,
    )
  }

  if (status === 429 || rawCode.includes('rate_limit') || rawCode.includes('insufficient_quota')) {
    if (rawCode.includes('insufficient_quota')) {
      return new ApiError(
        402,
        'AI visualization quota is unavailable or exhausted on the provider account.',
      )
    }
    return new ApiError(
      HTTP_STATUS.TOO_MANY_REQUESTS,
      'Visualization service is temporarily busy. Please try again shortly.',
    )
  }

  if (status === 401 || status === 403 || rawCode.includes('invalid_api_key')) {
    return new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      `The ${provider} visualization provider is not properly configured on this server.`,
    )
  }

  if (status === 501) {
    return new ApiError(
      501,
      err?.message || 'Selected AI provider is not yet implemented.',
    )
  }

  return new ApiError(
    502,
    'Unable to process room visualization request right now. Please try again later.',
  )
}
