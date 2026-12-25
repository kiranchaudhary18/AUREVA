import dotenv from 'dotenv'

dotenv.config()

function parseAllowedOrigins(rawValue) {
  if (!rawValue) return envIsProdFallback() ? [] : ['http://localhost:5173']
  return rawValue
    .split(',')
    .map((origin) =>
      origin
        .trim()
        .replace(/^['"]|['"]$/g, '')
        .replace(/\/+$/, ''),
    )
    .filter((origin) => Boolean(origin) && origin !== '*')
}

function envIsProdFallback() {
  return (process.env.NODE_ENV || 'development') === 'production'
}

function resolveFrontendOrigins() {
  const combined = [process.env.FRONTEND_URL, process.env.CLIENT_URL]
    .filter(Boolean)
    .join(',')
  return Array.from(new Set(parseAllowedOrigins(combined)))
}

function parseDurationToMs(durationStr, fallbackMs = 7 * 24 * 60 * 60 * 1000) {
  if (!durationStr || typeof durationStr !== 'string') return fallbackMs
  const match = durationStr.trim().match(/^(\d+)([smhd])$/i)
  if (!match) return fallbackMs
  const value = Number(match[1])
  const unit = match[2].toLowerCase()
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 }
  return value * multipliers[unit]
}

function parseNonNegativeNumber(rawValue, fallback = 0) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return fallback
  }
  const num = Number(rawValue)
  if (!Number.isFinite(num) || num < 0) return fallback
  return num
}

function parseOptionalNonNegativeNumber(rawValue) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return null
  }
  const num = Number(rawValue)
  if (!Number.isFinite(num) || num < 0) return null
  return num
}

function parsePositiveInt(rawValue, fallback) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return fallback
  }
  const num = Number(rawValue)
  if (!Number.isInteger(num) || num < 1) return fallback
  return num
}

const nodeEnv = process.env.NODE_ENV || 'development'
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d'

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  isTest: nodeEnv === 'test',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn,
  cookieName: process.env.AUTH_COOKIE_NAME || 'aureva_token',
  cookieMaxAgeMs: parseDurationToMs(jwtExpiresIn),
  resetTokenExpireMinutes: Number(process.env.RESET_PASSWORD_EXPIRE_MINUTES) || 15,
  frontendUrls: resolveFrontendOrigins(),
  primaryFrontendUrl: resolveFrontendOrigins()[0] || '',
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '')
      .replace(/\s+/g, ''),
    from: (process.env.EMAIL_FROM || process.env.SMTP_FROM || '').trim(),
  },
  contactNotificationEmail: (
    process.env.CONTACT_NOTIFICATION_EMAIL || ''
  ).trim(),
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    maxUploadBytes: 5 * 1024 * 1024, // 5 MB
    maxBatchFiles: 10,
  },
  razorpay: {
    keyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
    keySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
    webhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  },
  ai: {
    provider: (process.env.AI_PROVIDER || 'mock').trim().toLowerCase(),
    openAIApiKey: (process.env.OPENAI_API_KEY || '').trim(),
    openAIImageModel: (process.env.OPENAI_IMAGE_MODEL || '').trim(),
    openAIImageQuality: (process.env.OPENAI_IMAGE_QUALITY || 'medium').trim().toLowerCase(),
    openAIOutputFormat: (process.env.OPENAI_OUTPUT_FORMAT || 'png').trim().toLowerCase(),
    openAIImageSize: (process.env.OPENAI_IMAGE_SIZE || 'auto').trim().toLowerCase(),
    maxReferenceImages: parsePositiveInt(process.env.AI_MAX_REFERENCE_IMAGES, 15),
    requestTimeoutMs: parsePositiveInt(process.env.AI_REQUEST_TIMEOUT_MS, 120000),
    maxGenerationsPerUserPerDay: parsePositiveInt(
      process.env.AI_MAX_GENERATIONS_PER_DAY,
      10,
    ),
    cloudflareAccountId: (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim(),
    cloudflareApiToken: (process.env.CLOUDFLARE_API_TOKEN || '').trim(),
    cloudflareImageModel: (
      process.env.CLOUDFLARE_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-dev'
    ).trim(),
    cloudflareFluxSteps: parsePositiveInt(process.env.CLOUDFLARE_FLUX_STEPS, 25),
  },
  checkout: {
    currency: (process.env.CURRENCY || 'INR').trim().toUpperCase(),
    enableCod: process.env.ENABLE_COD === 'true',
    freeShippingThreshold: parseOptionalNonNegativeNumber(
      process.env.FREE_SHIPPING_THRESHOLD,
    ),
    standardShippingFee: parseNonNegativeNumber(
      process.env.STANDARD_SHIPPING_FEE,
      0,
    ),
    expressDeliverySurcharge: parseNonNegativeNumber(
      process.env.EXPRESS_DELIVERY_SURCHARGE,
      0,
    ),
    taxRatePercent: parseNonNegativeNumber(process.env.TAX_RATE_PERCENT, 0),
    sessionTtlMinutes: parsePositiveInt(
      process.env.CHECKOUT_SESSION_TTL_MINUTES,
      30,
    ),
  },
}

/**
 * Validates critical environment variables during server startup without ever
 * printing credential values. Logs non-fatal notices for optional integrations.
 */
export function validateStartupEnv() {
  const errors = []
  const minSecretLength = env.isProduction ? 32 : 16

  if (!env.mongoUri || !env.mongoUri.trim()) {
    errors.push('MONGODB_URI is required.')
  }

  if (!env.jwtSecret || env.jwtSecret.trim().length < minSecretLength) {
    errors.push(
      `JWT_SECRET is required and must be at least ${minSecretLength} characters in ${env.nodeEnv} mode.`,
    )
  }

  if (env.isProduction) {
    const rawOrigins = [process.env.FRONTEND_URL, process.env.CLIENT_URL]
      .filter(Boolean)
      .join(',')
    if (rawOrigins.split(',').map((o) => o.trim()).includes('*')) {
      errors.push('Wildcard "*" is not permitted in FRONTEND_URL/CLIENT_URL when credentials are enabled.')
    }
    if (!env.frontendUrls.length) {
      errors.push('FRONTEND_URL (or CLIENT_URL) must specify at least one allowed origin in production.')
    }
  }

  if (errors.length > 0) {
    throw new Error(`Startup environment validation failed:\n- ${errors.join('\n- ')}`)
  }

  const warnings = []
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    warnings.push('Razorpay credentials are not set (online checkout disabled).')
  }
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    warnings.push('Cloudinary credentials are not set (image uploads disabled).')
  }
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass || !env.smtp.from) {
    warnings.push('SMTP credentials are not set (outbound emails disabled).')
  }
  if (env.ai.provider === 'openai' && (!env.ai.openAIApiKey || !env.ai.openAIImageModel)) {
    warnings.push('AI_PROVIDER=openai is set, but OPENAI_API_KEY or OPENAI_IMAGE_MODEL is missing.')
  }
  if (env.ai.provider === 'cloudflare' && (!env.ai.cloudflareAccountId || !env.ai.cloudflareApiToken)) {
    warnings.push('AI_PROVIDER=cloudflare is set, but CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN is missing.')
  }
  if (
    env.isProduction &&
    env.frontendUrls.some((origin) => /localhost|127\.0\.0\.1/i.test(origin))
  ) {
    warnings.push('FRONTEND_URL contains localhost in production mode.')
  }

  return { warnings }
}
