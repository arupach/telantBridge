// Feature: minimal API server skeleton - 2026-12-05
// Purpose: telant-bridge bootstrap; the factory's first tasks will replace this
//          with the real seeker/employer endpoints.
// Usage: npm start (PORT env var optional, default 3000).
import express from 'express'
import { notFoundHandler, errorHandler } from './middleware/error-handler.js'
import { ApiError, wrap } from './errors.js'

export { ApiError, wrap }

// Feature: app factory + composable error middleware - 2026-12-05
// Purpose: tests (and future endpoint modules) can build a fresh app and
//          add their routes BEFORE the 404 catch-all is attached, which
//          would otherwise swallow any route registered later.
// Usage: const app = createApp(); app.get(...); applyErrorHandlers(app)
export function createApp() {
  const app = express()
  app.use(express.json())
  app.get('/health', (_req, res) => res.json({ ok: true, app: 'telant-bridge', version: '0.1.0' }))
  return app
}

// Feature: uniform error shape middleware - 2026-12-05
// Purpose: register after real routes; unmatched paths get 404 in the
//          { error: { code, message } } shape and every thrown error is
//          rendered the same way (see middleware/error-handler.js).
export function applyErrorHandlers(app) {
  app.use(notFoundHandler)
  app.use(errorHandler)
}

const app = createApp()
applyErrorHandlers(app)

const port = Number(process.env.PORT ?? 3000)
if (process.argv[1]?.endsWith('server.js')) {
  app.listen(port, () => console.log(`telant-bridge API listening on ${port}`))
}

export default app
