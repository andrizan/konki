import type { ListEntry, ListUpdate } from './list'
import { type ListApi, SignedOutError } from './list-store'

const TIMEOUT_MS = 30_000

async function request<Data>(path: string, init: RequestInit = {}): Promise<Data> {
  const response = await fetch(`/api/list${path}`, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (response.status === 401) throw new SignedOutError()
  if (!response.ok) throw new Error(`The list API responded with ${response.status}`)
  return response.json()
}

export const fetchMyList = () => request<{ name: string; entries: ListEntry[] }>('')

// keepalive lets a request finish when the person moves to another page right after a click.
export const listApi: ListApi = {
  save: (id, update) =>
    request(`/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
      keepalive: true,
    }),
  remove: (id) => request<ListUpdate>(`/${id}`, { method: 'DELETE', keepalive: true }),
}
