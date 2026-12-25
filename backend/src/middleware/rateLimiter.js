import rateLimit from 'express-rate-limit'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.isTest,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
})

export function createRateLimiter({
  windowMs,
  limit,
  message,
  skipInTest = true,
}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: skipInTest ? () => env.isTest : () => false,
    message: {
      success: false,
      message,
    },
    statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
  })
}

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 30,
  message: 'Too many authentication attempts. Please try again later.',
})

export const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  message: 'Too many contact inquiries submitted. Please try again later.',
})

export const newsletterRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  message: 'Too many newsletter requests. Please try again later.',
})

export const reviewWriteRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  message: 'Too many review submissions. Please try again later.',
})

export const roomImageUploadRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  message: 'Too many room image uploads. Please wait a few minutes and try again.',
})

export const visualizationGenerateRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  message: 'Too many AI visualization requests. Please wait a few minutes before trying again.',
})

export const guestVisualizationRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 6,
  message: 'Guest preview limit reached. Please wait a few minutes or sign in for more previews.',
})

export const consultationRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  message: 'Too many consultation messages. Please wait a moment and try again.',
})
