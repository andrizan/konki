import type { AstroCookies } from 'astro'
import { beforeEach, expect, test, vi } from 'vitest'

import { asAccount } from './account'
import { MalError } from './mal/client'
import { refreshTokens } from './mal/oauth'
import { clearSession, readSession, writeSession } from './session'

// The real modules read secrets from the server environment, which does not exist here.
vi.mock('./mal/client', () => ({
  MalError: class extends Error {
    readonly status: number
    constructor(status: number) {
      super()
      this.status = status
    }
  },
}))
vi.mock('./mal/oauth', () => ({ refreshTokens: vi.fn<typeof refreshTokens>() }))
vi.mock('./session', () => ({
  clearSession: vi.fn<typeof clearSession>(),
  readSession: vi.fn<typeof readSession>(),
  writeSession: vi.fn<typeof writeSession>(),
}))

// Only passed on to the mocked session functions.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion, typescript/no-unsafe-class-instance-assignment
const cookies = {} as AstroCookies
const SESSION = { name: 'tester', accessToken: 'old', refreshToken: 'refresh' }
const RENEWED = { accessToken: 'new', refreshToken: 'refresh-2' }

/** Accepts the renewed token only, like MyAnimeList an hour after login. */
const onlyNewToken = async ({ accessToken }: { accessToken: string }) => {
  if (accessToken !== RENEWED.accessToken) throw new MalError(401)
  return { ok: true }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.mocked(readSession).mockResolvedValue(SESSION)
})

test('a valid token answers directly and is never cached', async () => {
  const response = await asAccount(cookies, async ({ name }) => ({ name }))
  expect(await response.json()).toEqual({ name: 'tester' })
  expect(response.headers.get('Cache-Control')).toBe('private, no-store')
  expect(refreshTokens).not.toHaveBeenCalled()
})

test('an expired token is renewed, stored, and the request runs again', async () => {
  vi.mocked(refreshTokens).mockResolvedValue(RENEWED)
  const response = await asAccount(cookies, onlyNewToken)
  expect(await response.json()).toEqual({ ok: true })
  expect(refreshTokens).toHaveBeenCalledExactlyOnceWith('refresh')
  expect(writeSession).toHaveBeenCalledExactlyOnceWith(cookies, { ...SESSION, ...RENEWED })
})

test('a refused renewal ends the session', async () => {
  vi.mocked(refreshTokens).mockRejectedValue(new MalError(400))
  expect((await asAccount(cookies, onlyNewToken)).status).toBe(401)
  expect(clearSession).toHaveBeenCalledOnce()
})

test('a MyAnimeList outage during renewal keeps the session', async () => {
  vi.mocked(refreshTokens).mockRejectedValue(new MalError(503))
  expect((await asAccount(cookies, onlyNewToken)).status).toBe(502)
  expect(clearSession).not.toHaveBeenCalled()
})

test('other failures do not touch the session', async () => {
  expect((await asAccount(cookies, () => Promise.reject(new MalError(404)))).status).toBe(502)
  expect(refreshTokens).not.toHaveBeenCalled()
  expect(clearSession).not.toHaveBeenCalled()
})

test('without a session the answer is 401', async () => {
  vi.mocked(readSession).mockResolvedValue(null)
  expect((await asAccount(cookies, onlyNewToken)).status).toBe(401)
})
