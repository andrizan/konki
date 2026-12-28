import type { APIRoute } from 'astro'

import { callbackUrl, safeNext } from '@/lib/server/login-urls'
import { authorizeUrl } from '@/lib/server/mal/oauth'
import { toBase64Url } from '@/lib/server/seal'
import { startLogin } from '@/lib/server/session'

const randomText = () => toBase64Url(crypto.getRandomValues(new Uint8Array(48)))

/** Sends the visitor to myanimelist.net to sign in. */
export const GET: APIRoute = async ({ cookies, redirect, site, url }) => {
  const state = randomText()
  const verifier = randomText()
  await startLogin(cookies, { state, verifier, next: safeNext(url.searchParams.get('next'), url.origin) })
  return redirect(authorizeUrl({ state, verifier, redirectUri: callbackUrl(url, site) }), 302)
}
