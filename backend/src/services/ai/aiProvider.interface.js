/**
 * Provider-agnostic AI Room Visualization interface & response normalizer.
 *
 * Every AI provider MUST implement:
 *   - name: string
 *   - model: string
 *   - validateProviderConfiguration(): { valid: boolean, errors: string[] }
 *   - getProviderCapabilities(): {
 *       supportsImageEdit: boolean,
 *       supportsReferenceImages: boolean,
 *       maxReferenceImages: number,
 *       supportsMasks: boolean,
 *       supportsMultipleOutputs: boolean,
 *       isMock: boolean,
 *     }
 *   - generateRoomVisualization(request): Promise<StandardProviderResponse>
 */

export const REQUIRED_PROVIDER_METHODS = Object.freeze([
  'validateProviderConfiguration',
  'getProviderCapabilities',
  'generateRoomVisualization',
])

export function assertImplementsAIProvider(provider) {
  if (!provider || typeof provider !== 'object') {
    throw new Error('AI provider must be an object instance.')
  }
  if (!provider.name || typeof provider.name !== 'string') {
    throw new Error('AI provider must define a string "name".')
  }
  for (const method of REQUIRED_PROVIDER_METHODS) {
    if (typeof provider[method] !== 'function') {
      throw new Error(`AI provider "${provider.name}" is missing required method "${method}()".`)
    }
  }
  return provider
}

export function createStandardProviderResponse({
  provider,
  model = '',
  status = 'provider_unavailable',
  available = false,
  isMock = false,
  developmentMode = false,
  generatedImageUrl = null,
  generatedImagePublicId = '',
  providerRequestId = null,
  processingMetadata = {},
  error = null,
  message = '',
}) {
  return {
    provider: String(provider || 'unknown'),
    model: String(model || ''),
    status,
    available: Boolean(available && generatedImageUrl),
    isMock: Boolean(isMock),
    developmentMode: Boolean(developmentMode),
    generatedImageUrl: generatedImageUrl || null,
    generatedImagePublicId: generatedImagePublicId || '',
    providerRequestId: providerRequestId || null,
    processingMetadata,
    error,
    message,
  }
}
