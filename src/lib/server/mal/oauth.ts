import { MAL_CLIENT_ID, MAL_CLIENT_SECRET } from 'astro:env/server'

import { MalError } from './client'

const ENDPOINT = 'https://myanimelist.net/v1/oauth2'
const TIMEOUT_MS = 10_000

export type Tokens = { accessToken: string; refreshToken: string }

function credentials() {
  if (!MAL_CLIENT_ID || !MAL_CLIENT_SECRET) throw new Error('MAL_CLIENT_ID or MAL_CLIENT_SECRET is not set')
  return { client_id: MAL_CLIENT_ID, client_secret: MAL_CLIENT_SECRET }
}

/** Where the person signs in. MyAnimeList only supports the "plain" method, so the challenge is the verifier itself. */
export const authorizeUrl = (login: { state: string; verifier: string; redirectUri: string }) =>
  `${ENDPOINT}/authorize?${new URLSearchParams({
    response_type: 'code',
    client_id: credentials().client_id,
    state: login.state,
    redirect_uri: login.redirectUri,
    code_challenge: login.verifier,
    code_challenge_method: 'plain',
  })}`

async function requestTokens(grant: Record<string, string>): Promise<Tokens> {
  const response = await fetch(`${ENDPOINT}/token`, {
    method: 'POST',
    body: new URLSearchParams({ ...credentials(), ...grant }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new MalError(response.status)
  const { access_token, refresh_token }: { access_token: string; refresh_token: string } = await response.json()
  return { accessToken: access_token, refreshToken: refresh_token }
}

export const exchangeCode = (login: { code: string; verifier: string; redirectUri: string }) =>
  requestTokens({
    grant_type: 'authorization_code',
    code: login.code,
    code_verifier: login.verifier,
    redirect_uri: login.redirectUri,
  })

export const refreshTokens = (refreshToken: string) =>
  requestTokens({ grant_type: 'refresh_token', refresh_token: refreshToken })
