import { expect, test } from 'vitest'

import { describeFormat } from './describe'

test('the format names the length that is known', () => {
  expect(describeFormat({ format: 'TV', episodes: 12, minutes: 24 })).toBe('TV, 12 episodes, 24 min')
  expect(describeFormat({ format: 'Movie', episodes: 1, minutes: 115 })).toBe('Movie, 1 h 55 min')
  expect(describeFormat({ format: 'TV', episodes: null, minutes: null })).toBe('TV')
})
