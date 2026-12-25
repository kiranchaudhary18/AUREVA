import { Router } from 'express'
import {
  handleConsultation,
  handleConsultationSummary,
  handleConsultationSummaryPdf,
  handleTextToSpeech,
} from '../controllers/consultationController.js'
import { consultationRateLimiter } from '../middleware/rateLimiter.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  consultationRequestSchema,
  consultationSummarySchema,
  ttsRequestSchema,
} from '../validators/consultationValidator.js'

const router = Router()

router.post(
  '/consultation',
  consultationRateLimiter,
  validate(consultationRequestSchema),
  handleConsultation,
)

router.post(
  '/consultation-summary',
  consultationRateLimiter,
  validate(consultationSummarySchema),
  handleConsultationSummary,
)

router.post(
  '/consultation-summary/pdf',
  consultationRateLimiter,
  validate(consultationSummarySchema),
  handleConsultationSummaryPdf,
)

router.post(
  '/tts',
  consultationRateLimiter,
  validate(ttsRequestSchema),
  handleTextToSpeech,
)

export default router
