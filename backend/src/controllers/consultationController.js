import { HTTP_STATUS } from '../constants/httpStatus.js'
import { processConsultationMessage } from '../services/ai/consultationService.js'
import {
  generatePersonalizedSummary,
  generatePersonalizedSummaryPdfBuffer,
} from '../services/ai/consultationSummaryService.js'
import { synthesizeSpeechAudio } from '../services/ai/ttsService.js'

/**
 * POST /api/ai/consultation
 * Guest & authenticated safe, rate-limited, MongoDB-grounded consultation endpoint.
 */
export async function handleConsultation(req, res, next) {
  try {
    const result = await processConsultationMessage(req.body)
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /api/ai/consultation-summary
 * Generates a grounded AI (or deterministic template fallback) summary of the
 * visitor's Dream Home selections using verified MongoDB prices.
 */
export async function handleConsultationSummary(req, res, next) {
  try {
    const result = await generatePersonalizedSummary(req.body)
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /api/ai/consultation-summary/pdf
 * Streams a downloadable AUREVA Design & Product Selection Summary PDF
 * with verified MongoDB prices and zero private user information.
 */
export async function handleConsultationSummaryPdf(req, res, next) {
  try {
    const pdfBuffer = await generatePersonalizedSummaryPdfBuffer(req.body)
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="AUREVA-Dream-Home-Summary.pdf"',
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Content-Length', String(pdfBuffer.length))
    return res.status(HTTP_STATUS.OK).send(pdfBuffer)
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /api/ai/tts
 * Synthesizes spoken MP3 audio for an AI consultant reply via the configured
 * server-side provider. Returns 503 with fallback hint when unconfigured/unavailable
 * so the frontend seamlessly falls back to browser speech synthesis or text mode.
 */
export async function handleTextToSpeech(req, res, next) {
  try {
    const result = await synthesizeSpeechAudio(req.body)
    if (!result.ok) {
      return res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json({
        success: false,
        fallback: 'browser-tts',
        reason: result.reason,
        message: 'Server text-to-speech provider is unavailable.',
      })
    }

    res.setHeader('Content-Type', result.contentType)
    res.setHeader('X-TTS-Provider', result.provider)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Length', String(result.buffer.length))
    return res.status(HTTP_STATUS.OK).send(result.buffer)
  } catch (err) {
    return next(err)
  }
}
