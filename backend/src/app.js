import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { razorpayWebhook } from './controllers/checkoutController.js'
import { errorHandler } from './middleware/errorHandler.js'
import { notFound } from './middleware/notFound.js'
import { apiRateLimiter } from './middleware/rateLimiter.js'
import { sanitizeRequestBody } from './middleware/sanitizeInput.js'
import apiRoutes from './routes/index.js'

const SENSITIVE_QUERY_KEYS = new Set([
  'token',
  'secret',
  'password',
  'key',
  'signature',
  'email',
  'resettoken',
])

morgan.token('safe-url', (req) => {
  const raw = req.originalUrl || req.url || ''
  const qIdx = raw.indexOf('?')
  if (qIdx === -1) return raw
  const base = raw.slice(0, qIdx)
  const params = new URLSearchParams(raw.slice(qIdx + 1))
  for (const key of Array.from(params.keys())) {
    if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      params.set(key, '[REDACTED]')
    }
  }
  return `${base}?${params.toString()}`
})

const app = express()
app.disable('x-powered-by')

// Trust reverse proxy in production so HTTPS protocol & rate-limit client IPs resolve accurately
if (env.isProduction) {
  app.set('trust proxy', 1)
}

// Security headers
app.use(helmet())

// Environment-aware CORS policy (wildcard disallowed when credentials are enabled)
const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (Postman, curl, server-to-server health checks)
    if (!origin) return callback(null, true)
    const normalized = origin.trim().replace(/\/+$/, '')
    if (normalized !== '*' && env.frontendUrls.includes(normalized)) {
      return callback(null, true)
    }
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}

app.use(cors(corsOptions))
app.options(/.*/, cors(corsOptions))

// Request logging with sensitive query fields redacted (disabled in tests)
if (!env.isTest) {
  const logFormat = env.isProduction
    ? ':remote-addr - [:date[clf]] ":method :safe-url HTTP/:http-version" :status :res[content-length] ":user-agent"'
    : ':method :safe-url :status :response-time ms'
  app.use(morgan(logFormat))
}

// Rate limiting on API routes
app.use('/api', apiRateLimiter)

// Razorpay webhook MUST receive the exact unmodified raw body BEFORE express.json()
app.post(
  '/api/webhooks/razorpay',
  express.raw({ type: 'application/json', limit: '1mb' }),
  razorpayWebhook,
)

// Body & cookie parsers + NoSQL/prototype-pollution sanitizer
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))
app.use(sanitizeRequestBody)
app.use(cookieParser())

// Root status endpoint (helpful when opening the deployed Vercel backend URL directly)
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'AUREVA API',
    status: 'running',
    health: '/api/health',
  })
})

// API route registration
app.use('/api', apiRoutes)

// 404 & centralized error handling
app.use(notFound)
app.use(errorHandler)

export default app
