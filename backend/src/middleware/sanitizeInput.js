const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue)
  }
  if (value && typeof value === 'object' && !(value instanceof Date) && !Buffer.isBuffer(value)) {
    const clean = {}
    for (const [key, val] of Object.entries(value)) {
      // Strip MongoDB query operator keys (`$gt`, `$ne`, etc.) and prototype pollution keys
      if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue
      }
      clean[key] = sanitizeValue(val)
    }
    return clean
  }
  return value
}

/**
 * Defense-in-depth middleware that removes MongoDB operator keys (`$*`),
 * dotted keys, and prototype-pollution keys from parsed JSON/form bodies.
 * Never mutates Express 5's read-only req.query getter or raw Buffer webhook bodies.
 */
export function sanitizeRequestBody(req, _res, next) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    req.body = sanitizeValue(req.body)
  }
  return next()
}
