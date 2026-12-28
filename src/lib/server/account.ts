import type { AstroCookies } from 'astro'

import { MalError } from './mal/client'
import { refreshTokens, type Tokens } from './mal/oauth'
import { clearSession, readSession, type Session, writeSession } from './session'

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })

function signedOut(cookies: AstroCookies) {
  clearSession(cookies)
  return json({ error: 'signed-out' }, 401)
}

function failed(error: unknown) {
  console.error('MyAnimeList request failed', error)
  return json({ error: 'unavailable' }, 502)
}

/**
 * Answers an API request with MyAnimeList data of the signed-in person. Access tokens last about an hour, so a refused
 * one is renewed and the request runs again.
 */
export async function asAccount(cookies: AstroCookies, run: (session: Session) => Promise<unknown>): Promise<Response> {
  const session = await readSession(cookies)
  if (!session) return signedOut(cookies)
  try {
    return json(await run(session))
  } catch (error) {
    if (!(error instanceof MalError) || error.status !== 401) return failed(error)
  }

  let tokens: Tokens
  try {
    tokens = await refreshTokens(session.refreshToken)
  } catch (error) {
    // A refusal means the login is over. Anything else is a temporary problem and must not sign the person out.
    return error instanceof MalError && error.status < 500 ? signedOut(cookies) : failed(error)
  }
  const renewed = { ...session, ...tokens }
  await writeSession(cookies, renewed)
  try {
    return json(await run(renewed))
  } catch (error) {
    return failed(error)
  }
}
