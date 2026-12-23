/**
 * Validates and sanitizes req.body using a Zod schema.
 * Reassigns parsed data so unknown fields (e.g., role, isEmailVerified) are stripped.
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {})
    if (!result.success) {
      return next(result.error)
    }
    req.body = result.data
    return next()
  }
}

/**
 * Validates req.query using a Zod schema.
 * Stores sanitized query on req.validatedQuery because Express 5 exposes
 * req.query as a read-only getter on IncomingMessage.
 */
export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query ?? {})
    if (!result.success) {
      return next(result.error)
    }
    req.validatedQuery = result.data
    return next()
  }
}
