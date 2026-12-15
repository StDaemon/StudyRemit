import { healthCheck, openStore, runWithDatabase } from '../lib/backend.mjs'

const responseHeaders = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function errorResponse(status, error) {
  return Response.json({ error }, { status, headers: responseHeaders })
}

export default async function handle(request, context) {
  const url = new URL(request.url)
  try {
    if (url.pathname === '/healthz' && request.method === 'GET') {
      return Response.json(await healthCheck(url.hostname), { headers: responseHeaders })
    }
    if (request.method !== 'POST') return errorResponse(405, 'Use POST')
    if (request.headers.get('origin') !== url.origin || request.headers.get('x-study') !== '1') {
      return errorResponse(403, 'Invalid origin')
    }

    const limit = url.pathname === '/api/upload' ? 5_800_000 : 500_000
    const bytes = Buffer.from(await request.arrayBuffer())
    if (bytes.length === 0 || bytes.length > limit) return errorResponse(400, 'Invalid input')

    const result = await runWithDatabase(openStore(context), {
      path: url.pathname,
      body: bytes.toString('utf8'),
      cookie: request.headers.get('cookie') || '',
    }, url.hostname)
    if (!result) return errorResponse(503, 'The workspace is busy. Try again.')

    const headers = new Headers(responseHeaders)
    if (result.cookie !== null) {
      const maxAge = result.cookie ? 28_800 : 0
      const secure = url.protocol === 'https:' ? '; Secure' : ''
      headers.set('Set-Cookie', `sr7=${result.cookie}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`)
    }
    return Response.json(result.data, { status: result.status, headers })
  } catch (error) {
    console.error('StudyRemit API unavailable', error.name, error.code || '')
    return errorResponse(503, 'StudyRemit backend unavailable')
  }
}

export const config = {
  path: ['/api/:operation', '/healthz'],
}
