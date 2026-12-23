/**
 * Wraps async Express route handlers so rejected promises pass cleanly
 * to the centralized error-handling middleware.
 */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}
