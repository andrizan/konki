import { expect, test } from 'vitest'

import { enumLabel } from './labels'

test('AniList and MyAnimeList values become the same readable text', () => {
  expect(enumLabel('TV_SHORT')).toBe('TV short')
  expect(enumLabel('LIGHT_NOVEL')).toBe('Light novel')
  expect(enumLabel('light_novel')).toBe('Light novel')
  expect(enumLabel('RELEASING')).toBe('Airing')
  expect(enumLabel('currently_airing')).toBe('Airing')
  expect(enumLabel('4_koma_manga')).toBe('4-koma manga')
  expect(enumLabel(null)).toBeNull()
})
