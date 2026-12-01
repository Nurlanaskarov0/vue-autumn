import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { createAuthApi } from '../server/auth.js'

function client() {
  const api = createAuthApi()
  return async (endpoint, { token, credentials } = {}) => {
    const req = Readable.from(credentials ? [JSON.stringify(credentials)] : [])
    req.method = endpoint === 'session' ? 'GET' : 'POST'
    req.url = '/api/auth/' + endpoint
    req.headers = { 'content-type': 'application/json', authorization: 'Bearer ' + (token ?? '') }
    const res = {
      setHeader() {},
      end(body) { this.body = JSON.parse(body) },
    }
    await api(req, res, () => assert.fail('Expected the auth API to handle this request'))
    return res
  }
}

const credentials = { username: 'student', password: 'taskly-demo' }

test('login issues independent sessions and logout revokes only the supplied token', async () => {
  const send = client()
  assert.equal((await send('login', { credentials: { ...credentials, password: 'wrong' } })).statusCode, 401)
  assert.equal((await send('session', { token: 'invalid' })).statusCode, 401)
  const first = await send('login', { credentials })
  const second = await send('login', { credentials })
  assert.equal(first.statusCode, 200)
  assert.notEqual(first.body.token, second.body.token)
  const session = await send('session', first.body)
  assert.equal(session.body.expiresAt, first.body.expiresAt)
  await send('logout', first.body)
  assert.equal((await send('session', first.body)).statusCode, 401)
  assert.equal((await send('session', second.body)).statusCode, 200)
})

test('expired tokens require a fresh login', async t => {
  const send = client()
  const { body } = await send('login', { credentials })
  t.mock.method(Date, 'now', () => body.expiresAt)
  assert.equal((await send('session', body)).statusCode, 401)
})
