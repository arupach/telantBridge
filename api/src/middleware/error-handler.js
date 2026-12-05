// Feature: uniform API error shape middleware - 2026-12-05
// Purpose: every error response is { error: { code, message } } with the
//          correct HTTP status; stacks and raw messages never reach the
//          client. Unmatched routes also answer in this shape (404).
// Usage: app.use(errorHandler) after the real routes (server.js does it).
import { ApiError } from '../errors.js'

// 404 catch-all: runs when no route matched.
export function notFoundHandler(_req, _res, next) {
  next(ApiError.notFound('Route not found'))
}

// Final 4-arg error middleware: maps any thrown/passed error to the shape.
export function errorHandler(err, _req, res, _next) {
  let status = 500
  let code = 'INTERNAL_ERROR'
  let message = 'Internal server error'
  let details

  if (err instanceof ApiError) {
    status = err.statusCode
    code = err.code
    message = err.message
    if (err.details !== undefined) details = err.details
    console.error(`${code}: ${message}`)
  } else if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    // express.json() body parse failure
    status = 400
    code = 'INVALID_JSON'
    message = 'Malformed JSON body'
  } else {
    // Unknown error: log the real stack server-side, never leak it.
    console.error(err)
  }

  const body = { error: { code, message } }
  if (details !== undefined) body.error.details = details
  res.status(status).json(body)
}
