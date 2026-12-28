import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { currentSeason, nextSeason, parseSeason, seasonOfMonth } from './season'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test.each([
  [0, 'winter'],
  [2, 'winter'],
  [3, 'spring'],
  [6, 'summer'],
  [9, 'fall'],
  [11, 'fall'],
])('month %i belongs to %s', (month, season) => {
  expect(seasonOfMonth(month)).toBe(season)
})

test('December is still fall of the same year', () => {
  vi.setSystemTime('2026-12-28T12:00:00Z')
  expect(currentSeason()).toEqual({ year: 2026, season: 'fall' })
})

test('the season after fall is winter of the next year', () => {
  expect(nextSeason({ year: 2026, season: 'fall' })).toEqual({ year: 2027, season: 'winter' })
  expect(nextSeason({ year: 2026, season: 'winter' })).toEqual({ year: 2026, season: 'spring' })
})

test('only known seasons between 1970 and next season can be opened', () => {
  vi.setSystemTime('2026-12-28T12:00:00Z')
  expect(parseSeason('2027', 'winter')).toEqual({ year: 2027, season: 'winter' })
  expect(parseSeason('1970', 'fall')).toEqual({ year: 1970, season: 'fall' })
  expect(parseSeason('1969', 'fall')).toBeNull()
  expect(parseSeason('2028', 'fall')).toBeNull()
  expect(parseSeason('2026', 'autumn')).toBeNull()
  expect(parseSeason('2026.0', 'fall')).toBeNull()
  expect(parseSeason(undefined, null)).toBeNull()
})
