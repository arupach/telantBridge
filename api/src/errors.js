// Feature: ApiError error class + async route wrapper - 2026-12-05
// Purpose: give every endpoint a uniform, typed error to throw so the
//          error middleware can render { error: { code, message } } with
//          the right HTTP status and no internals leaked.
// Usage: throw ApiError.notFound('Job not found') from a handler, or
//        export wrap(handler) so async rejections reach the middleware.
export class ApiError extends Error {
  constructor(statusCode, code, message, details) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
    if (details !== undefined) this.details = details
  }

  static badRequest(message = 'Bad request', details) {
    return new ApiError(400, 'BAD_REQUEST', message, details)
  }
  static unauthorized(message = 'Unauthorized', details) {
    return new ApiError(401, 'UNAUTHORIZED', message, details)
  }
  static forbidden(message = 'Forbidden', details) {
    return new ApiError(403, 'FORBIDDEN', message, details)
  }
  static notFound(message = 'Not found', details) {
    return new ApiError(404, 'NOT_FOUND', message, details)
  }
  static conflict(message = 'Conflict', details) {
    return new ApiError(409, 'CONFLICT', message, details)
  }
  static internal(message = 'Internal server error', details) {
    return new ApiError(500, 'INTERNAL_ERROR', message, details)
  }
}

// Wrap an async route handler so a rejection is forwarded via next(err)
// instead of becoming an unhandled promise rejection.
export function wrap(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
