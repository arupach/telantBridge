// Feature: uniform error shape tests - 2026-12-05
// Purpose: verify every error response is { error: { code, message } }
//          with the right HTTP status, no stack, no leaked messages.
// Usage: npm test (runs alongside the health test).
import { test } from 'node:test'
import assert from 'node:assert'
import http from 'node:http'
import { createApp, applyErrorHandlers } from '../src/server.js'
import { ApiError, wrap } from '../src/errors.js'

// Build a dedicated app: routes must be registered before the 404 catch-all.
function makeTestApp() {
  const app = createApp()
  app.post('/__test/echo', (_req, res) => res.json({ ok: true }))
  app.get('/__test/forbidden', wrap(() => {
    throw ApiError.forbidden('nope')
  }))
  app.get('/__test/boom', wrap(() => {
    throw new Error('boom')
  }))
  applyErrorHandlers(app)
  return app
}

async function withServer(fn) {
  const server = http.createServer(makeTestApp())
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const { port } = server.address()
  try {
    await fn(`http://127.0.0.1:${port}`)
  } finally {
    server.close()
  }
}

test('ApiError.forbidden maps to 403 with the shape', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/__test/forbidden`)
    const body = await res.json()
    assert.equal(res.status, 403)
    assert.deepEqual(Object.keys(body), ['error'])
    assert.deepEqual(Object.keys(body.error).sort(), ['code', 'message'])
    assert.equal(body.error.code, 'FORBIDDEN')
    assert.equal(body.error.message, 'nope')
  })
})

test('unknown error maps to 500 INTERNAL_ERROR without leaking', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/__test/boom`)
    const body = await res.json()
    assert.equal(res.status, 500)
    assert.deepEqual(Object.keys(body), ['error'])
    assert.deepEqual(Object.keys(body.error).sort(), ['code', 'message'])
    assert.equal(body.error.code, 'INTERNAL_ERROR')
    assert.equal(body.error.message, 'Internal server error')
    assert.equal(JSON.stringify(body).includes('boom'), false)
    assert.equal(JSON.stringify(body).includes('stack'), false)
  })
})

test('malformed JSON body maps to 400 INVALID_JSON', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/__test/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ not json',
    })
    const body = await res.json()
    assert.equal(res.status, 400)
    assert.deepEqual(Object.keys(body), ['error'])
    assert.deepEqual(Object.keys(body.error).sort(), ['code', 'message'])
    assert.equal(body.error.code, 'INVALID_JSON')
  })
})

test('unmatched route maps to 404 NOT_FOUND in the shape', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/nope`)
    const body = await res.json()
    assert.equal(res.status, 404)
    assert.deepEqual(Object.keys(body), ['error'])
    assert.deepEqual(Object.keys(body.error).sort(), ['code', 'message'])
    assert.equal(body.error.code, 'NOT_FOUND')
  })
})
