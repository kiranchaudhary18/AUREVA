import { createStandardProviderResponse } from '../aiProvider.interface.js'

/**
 * Honest mock AI provider for development & automated testing.
 * Strictly NEVER returns a fake generated image, marks status completed,
 * or saves mock versions into MongoDB.
 */
export const mockAIProvider = {
  name: 'mock',
  model: 'none',

  validateProviderConfiguration() {
    return { valid: true, errors: [] }
  },

  getProviderCapabilities() {
    return {
      supportsImageEdit: false,
      supportsReferenceImages: true,
      maxReferenceImages: 10,
      supportsMasks: false,
      supportsMultipleOutputs: false,
      isMock: true,
    }
  },

  async generateRoomVisualization(request) {
    return createStandardProviderResponse({
      provider: 'mock',
      model: 'none',
      status: 'provider_unavailable',
      available: false,
      isMock: true,
      developmentMode: true,
      generatedImageUrl: null,
      generatedImagePublicId: '',
      providerRequestId: null,
      processingMetadata: {
        preparedPromptLength: request?.prompt?.length || 0,
        referenceImageCount: request?.furnitureReferences?.length || 0,
        placementAreaCount: request?.placementAreas?.length || 0,
      },
      message:
        'AI room visualization is running in development mock mode. Connect a real AI provider to generate previews.',
    })
  },
}
