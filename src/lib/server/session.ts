import type { AstroCookies } from 'astro'
import { MAL_CLIENT_SECRET } from 'astro:env/server'

import type { Tokens } from './mal/oauth'
import { seal, unseal } from './seal'

/** Lives only in the visitor's browser, sealed. Konki has no database. */
export type Session = Tokens & { name: string }

/** Kept while the visitor is on myanimelist.net to sign in. */
export type PendingLogin = { state: string; verifier: string; next: string }

const SESSION = '__Host-session'
const LOGIN = '__Host-login'
/** Readable by scripts and holds no data. Cached pages use it to show the signed-in controls. */
const SIGNED_IN = 'signed-in'

// MyAnimeList refresh tokens last one month.
const SESSION_SECONDS = 30 * 24 * 3600
const LOGIN_SECONDS = 600

const OPTIONS = { path: '/', secure: true, sameSite: 'lax' } as const

function secret() {
  if (!MAL_CLIENT_SECRET) throw new Error('MAL_CLIENT_SECRET is not set')
  return MAL_CLIENT_SECRET
}

async function read<Value>(cookies: AstroCookies, name: string): Promise<Value | null> {
  const sealed = cookies.get(name)?.value
  return sealed ? unseal<Value>(sealed, secret()) : null
}

export const readSession = (cookies: AstroCookies) => read<Session>(cookies, SESSION)

export async function writeSession(cookies: AstroCookies, session: Session) {
  cookies.set(SESSION, await seal(session, secret()), { ...OPTIONS, httpOnly: true, maxAge: SESSION_SECONDS })
  cookies.set(SIGNED_IN, '1', { ...OPTIONS, maxAge: SESSION_SECONDS })
}

export function clearSession(cookies: AstroCookies) {
  cookies.delete(SESSION, OPTIONS)
  cookies.delete(SIGNED_IN, OPTIONS)
}

export async function startLogin(cookies: AstroCookies, login: PendingLogin) {
  cookies.set(LOGIN, await seal(login, secret()), { ...OPTIONS, httpOnly: true, maxAge: LOGIN_SECONDS })
}

/** Reads the pending login once. A second visit to the callback address finds nothing. */
export async function finishLogin(cookies: AstroCookies): Promise<PendingLogin | null> {
  const login = await read<PendingLogin>(cookies, LOGIN)
  cookies.delete(LOGIN, OPTIONS)
  return login
}
