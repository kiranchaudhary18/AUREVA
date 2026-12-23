export class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.isOperational = true
    this.errors = errors
    Error.captureStackTrace?.(this, this.constructor)
  }
}
