import { MAL_CLIENT_ID } from 'astro:env/server'

const ENDPOINT = 'https://api.myanimelist.net/v2'
const TIMEOUT_MS = 10_000

export class MalError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`MyAnimeList responded with ${status}`)
    this.status = status
  }
}

type RequestOptions = {
  method?: 'GET' | 'PATCH' | 'DELETE'
  params?: Record<string, string>
  form?: URLSearchParams
  /** Access token of the person the request is for. Without it only public data is available. */
  token?: string
}

/** Server only: the API needs a client id or a token, and does not allow requests from browsers. */
export async function mal(path: string, { method = 'GET', params, form, token }: RequestOptions): Promise<Response> {
  if (!MAL_CLIENT_ID) throw new Error('MAL_CLIENT_ID is not set')
  const response = await fetch(`${ENDPOINT}${path}?${new URLSearchParams(params)}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : { 'X-MAL-CLIENT-ID': MAL_CLIENT_ID },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(form && { body: form }),
  })
  if (!response.ok) throw new MalError(response.status)
  return response
}
