import { env } from '../../config/env.js'
import { HTTP_STATUS } from '../../constants/httpStatus.js'
import { ApiError } from '../../utils/ApiError.js'
import { assertImplementsAIProvider } from './aiProvider.interface.js'
import { cloudflareAIProvider } from './providers/cloudflareAIProvider.js'
import { mockAIProvider } from './providers/mockAIProvider.js'
import { openAIProvider } from './providers/openAIProvider.js'

const PROVIDERS = {
  mock: mockAIProvider,
  openai: openAIProvider,
  cloudflare: cloudflareAIProvider,
}

export const SUPPORTED_AI_PROVIDERS = Object.freeze(Object.keys(PROVIDERS))

/**
 * Resolves and validates the configured AI provider from `AI_PROVIDER`.
 * Defaults to `mock` when unset. Throws explicit configuration errors for
 * unsupported provider names or unconfigured OpenAI settings.
 */
export function resolveAIProvider(overrideName) {
  const providerName = String(
    overrideName !== undefined ? overrideName : env.ai?.provider || 'mock',
  )
    .trim()
    .toLowerCase()

  const provider = PROVIDERS[providerName]
  if (!provider) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      `Unsupported AI provider "${providerName}". Supported providers: ${SUPPORTED_AI_PROVIDERS.join(', ')}.`,
    )
  }

  assertImplementsAIProvider(provider)

  const configCheck = provider.validateProviderConfiguration()
  if (!configCheck.valid) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      `AI provider "${providerName}" is not properly configured: ${configCheck.errors.join(' ')}`,
    )
  }

  return provider
}
