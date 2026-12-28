import type { APIRoute } from 'astro'

import { callbackUrl } from '@/lib/server/login-urls'
import { fetchUserName } from '@/lib/server/mal/list'
import { exchangeCode } from '@/lib/server/mal/oauth'
import { finishLogin, writeSession } from '@/lib/server/session'

/** MyAnimeList sends the visitor back here, with a code that is worth one pair of tokens. */
export const GET: APIRoute = async ({ cookies, redirect, site, url }) => {
  const login = await finishLogin(cookies)
  const code = url.searchParams.get('code')
  if (url.searchParams.get('error') === 'access_denied') return redirect('/my-list?login=cancelled', 302)
  if (!login || !code || url.searchParams.get('state') !== login.state) return redirect('/my-list?login=failed', 302)

  try {
    const tokens = await exchangeCode({ code, verifier: login.verifier, redirectUri: callbackUrl(url, site) })
    await writeSession(cookies, { ...tokens, name: await fetchUserName(tokens.accessToken) })
  } catch (error) {
    console.error('Login failed', error)
    return redirect('/my-list?login=failed', 302)
  }
  return redirect(login.next, 302)
}
