import { expect, test } from 'vitest'

import { seal, unseal } from './seal'

const SESSION = { name: '名前', accessToken: 'a'.repeat(1000), refreshToken: 'b'.repeat(1000) }

test('a sealed value opens with the same secret only', async () => {
  const sealed = await seal(SESSION, 'secret')
  expect(await unseal(sealed, 'secret')).toEqual(SESSION)
  expect(await unseal(sealed, 'other')).toBeNull()
})

test('changed or broken values do not open', async () => {
  const sealed = await seal(SESSION, 'secret')
  const flipped = (sealed.startsWith('A') ? 'B' : 'A') + sealed.slice(1)
  expect(await unseal(flipped, 'secret')).toBeNull()
  expect(await unseal('', 'secret')).toBeNull()
  expect(await unseal('not base64 !', 'secret')).toBeNull()
})

test('a session with tokens of the usual size fits in one cookie', async () => {
  const sealed = await seal(SESSION, 'secret')
  expect(sealed).toMatch(/^[\w-]+$/)
  expect(sealed.length).toBeLessThan(4000)
})
