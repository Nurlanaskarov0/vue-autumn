import { randomBytes } from 'node:crypto'

const lifetime = 60 * 60 * 1000

// Each running coursework server owns its sessions. Restarting it signs users out.
export function createAuthApi() {
  const sessions = new Map()
  return async function authApi(req, res, next) {
    const path = req.url.split('?')[0]
    if (!path.startsWith('/api/auth/')) return next()
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    function reply(status, payload) {
      res.statusCode = status
      res.end(JSON.stringify(payload))
    }

    if (path === '/api/auth/login' && req.method === 'POST') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        return reply(415, { message: 'Send credentials as JSON.' })
      }
      let credentials
      try {
        let body = ''
        for await (const chunk of req) {
          body += chunk
          if (body.length > 1024) return reply(413, { message: 'Request too large.' })
        }
        credentials = JSON.parse(body)
      } catch {
        return reply(400, { message: 'Invalid login request.' })
      }
      if (credentials?.username !== 'student' || credentials.password !== 'taskly-demo') {
        return reply(401, { message: 'Incorrect username or password.' })
      }
      for (const [token, expiresAt] of sessions) {
        if (expiresAt <= Date.now()) sessions.delete(token)
      }
      const token = randomBytes(32).toString('hex')
      const expiresAt = Date.now() + lifetime
      sessions.set(token, expiresAt)
      return reply(200, { token, expiresAt })
    }

    const token = /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1]
    if (path === '/api/auth/logout' && req.method === 'POST') {
      sessions.delete(token)
      return reply(200, { signedOut: true })
    }
    if (path === '/api/auth/session' && req.method === 'GET') {
      const expiresAt = sessions.get(token)
      if (!expiresAt || expiresAt <= Date.now()) {
        sessions.delete(token)
        return reply(401, { message: 'Please sign in again.' })
      }
      return reply(200, { expiresAt })
    }
    return reply(404, { message: 'Unknown authentication endpoint.' })
  }
}
