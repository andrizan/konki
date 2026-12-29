import { expect, test } from 'vitest'

import { malCharacterUrl, malPersonUrl, malStaffUrl, malStudioUrl, parseAnimeId } from './anime'

test('only plain ids count, so a title has one address', () => {
  expect(parseAnimeId('61987')).toBe(61_987)
  for (const value of ['0', '007', '1.5', '-1', 'abc', '12345678', '', undefined]) {
    expect(parseAnimeId(value)).toBeNull()
  }
})

test('people and characters are linked by name', () => {
  expect(malPersonUrl('Aoi Yuuki')).toBe('https://myanimelist.net/people.php?cat=person&q=Aoi+Yuuki')
  expect(malCharacterUrl('Robin Nico')).toBe('https://myanimelist.net/character.php?cat=character&q=Robin+Nico')
  expect(malStaffUrl(1)).toBe('https://myanimelist.net/anime/1/_/characters#staff')
})

test('studios are linked by id', () => {
  expect(malStudioUrl(28)).toBe('https://myanimelist.net/anime/producer/28')
})
