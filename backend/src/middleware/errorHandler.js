import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from '../utils/ApiError.js'

export function errorHandler(err, req, res, _next) {
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR
  let message = 'Internal server error'
  let errors = null

  if (err instanceof ApiError) {
    statusCode = err.statusCode
    message = err.message
    errors = err.errors
  } else if (err instanceof ZodError) {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Validation failed'
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Invalid JSON request body'
  } else if (err?.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = `Invalid identifier for field "${err.path}"`
  } else if (err?.name === 'ValidationError' && err.errors) {
    statusCode = HTTP_STATUS.BAD_REQUEST
    message = 'Validation failed'
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }))
  } else if (err?.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field'
    message = `A record with this ${duplicateField} already exists`
  } else if (err?.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED
    message = 'Invalid authentication token'
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED
    message = 'Authentication token has expired'
  } else if (err?.message === 'Not allowed by CORS') {
    statusCode = HTTP_STATUS.FORBIDDEN
    message = 'Origin is not permitted by CORS policy'
  } else if (err?.statusCode) {
    statusCode = err.statusCode
    message = err.message || message
  } else if (!env.isProduction && err?.message) {
    message = err.message
  }

  if (!env.isTest && statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    if (env.isProduction) {
      console.error(
        JSON.stringify({
          event: 'server_error',
          timestamp: new Date().toISOString(),
          method: req.method,
          path: req.path,
          statusCode,
          errorName: err?.name || 'Error',
          message: String(err?.message || 'Internal server error').slice(0, 240),
        }),
      )
    } else {
      console.error('[ERROR]', err?.name || 'Error', err?.message || err)
    }
  }

  const payload = {
    success: false,
    message,
  }

  if (errors) {
    payload.errors = errors
  }

  if (!env.isProduction && err?.stack && statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    payload.stack = err.stack
  }

  res.status(statusCode).json(payload)
}
