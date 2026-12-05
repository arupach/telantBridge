// Feature: minimal API server skeleton - 2026-12-05
// Purpose: telant-bridge bootstrap; the factory's first tasks will replace this
//          with the real seeker/employer endpoints.
// Usage: npm start (PORT env var optional, default 3000).
import express from 'express'

const app = express()
app.use(express.json())

app.get('/health', (_req, res) => res.json({ ok: true, app: 'telant-bridge', version: '0.1.0' }))

const port = Number(process.env.PORT ?? 3000)
if (process.argv[1]?.endsWith('server.js')) {
  app.listen(port, () => console.log(`telant-bridge API listening on ${port}`))
}

export default app
