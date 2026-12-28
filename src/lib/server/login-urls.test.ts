import { expect, test } from 'vitest'

import { callbackUrl, safeNext } from './login-urls'

const ORIGIN = 'https://konki.andrizan.com'

test('people return to the page they came from', () => {
  expect(safeNext('/season/2026/fall?page=2', ORIGIN)).toBe('/season/2026/fall?page=2')
  expect(safeNext(null, ORIGIN)).toBe('/my-list')
})

test.each(['https://evil.example', '//evil.example', String.raw`/\evil.example`, 'javascript:alert(1)', 'my-list'])(
  '%s falls back to the list',
  (next) => {
    expect(safeNext(next, ORIGIN)).toBe('/my-list')
  },
)

test('the callback uses the registered addresses', () => {
  const site = new URL(ORIGIN)
  expect(callbackUrl(new URL('http://konki.andrizan.com/auth/login'), site)).toBe(`${ORIGIN}/auth/callback`)
  expect(callbackUrl(new URL('http://localhost:4321/auth/login'), site)).toBe('http://localhost:4321/auth/callback')
})
