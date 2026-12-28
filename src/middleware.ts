import { defineMiddleware } from 'astro:middleware'

const HEADERS = {
  'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}

/** Other sites must not reach the list API, not even with a visitor's cookies. Old browsers do not send the header. */
const isForeign = (request: Request) => !['same-origin', 'none', null].includes(request.headers.get('Sec-Fetch-Site'))

export const onRequest = defineMiddleware(async ({ redirect, request, site, url }, next) => {
  // The session cookie only travels over https, so login would fail on a page opened with http.
  if (url.protocol === 'http:' && url.hostname === site?.hostname) {
    return redirect(url.href.replace('http:', 'https:'), 301)
  }
  if (url.pathname.startsWith('/api/') && isForeign(request)) return new Response(null, { status: 403 })

  const response = await next()
  for (const [name, value] of Object.entries(HEADERS)) response.headers.set(name, value)
  return response
})
