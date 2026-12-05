// Feature: health endpoint smoke test - 2026-12-05
// Purpose: baseline test the factory's pipeline can run (npm test).
import { test } from 'node:test'
import assert from 'node:assert'
import http from 'node:http'
import app from '../src/server.js'

test('GET /health answers ok', async () => {
  const server = http.createServer(app)
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const { port } = server.address()
  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.ok, true)
    assert.equal(body.app, 'telant-bridge')
  } finally {
    server.close()
  }
})
