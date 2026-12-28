import { expect, test } from 'vitest'

import type { ListEntry } from '@/lib/list'

import { compare, finishYears, profileOf } from './stats'

const entry = (rest: Partial<ListEntry> = {}): ListEntry => ({
  malId: 1,
  title: 'Title',
  nativeTitle: null,
  cover: { color: null },
  genres: ['Action'],
  studios: ['OLM'],
  episodes: 12,
  minutes: 24,
  status: 'completed',
  score: 8,
  watched: 12,
  finishedOn: '2026-10-02',
  ...rest,
})

const LIST = [
  entry(),
  entry({ genres: ['Action', 'Drama'], score: 6, finishedOn: '2026-01-15' }),
  entry({ genres: ['Drama'], studios: [], score: 0, finishedOn: '2024-05' }),
  entry({ genres: ['Mystery'], finishedOn: '2024' }),
  entry({ finishedOn: null }),
  entry({ status: 'watching', watched: 3, score: 10, finishedOn: null }),
]

const totals = (rows: { name: string; parts: { count: number }[] }[]) =>
  Object.fromEntries(rows.map(({ name, parts }) => [name, parts.reduce((sum, { count }) => sum + count, 0)]))

test('years with a finished title are offered, newest first', () => {
  expect(finishYears(LIST)).toEqual([2026, 2024])
})

test('all time counts every title, also those without a finish date', () => {
  const profile = profileOf(LIST, 'all')
  expect(profile).toMatchObject({ finished: 5, episodes: 63, mean: 8, undated: 2 })
  expect(profile.days).toBeCloseTo((63 * 24) / 1440)
})

test('a year only counts what was finished in it', () => {
  expect(profileOf(LIST, 2026)).toMatchObject({ finished: 2, episodes: 24, mean: 7, undated: 0 })
  expect(profileOf(LIST, 2025)).toMatchObject({ finished: 0, episodes: 0, mean: null })
})

test('the year chart has one bar per month in the colour of its season', () => {
  const { finishedRows } = profileOf(LIST, 2026)
  expect(finishedRows).toHaveLength(12)
  expect(finishedRows[0]).toEqual({
    name: 'January 2026',
    short: 'Jan',
    tiny: 'J',
    parts: [{ name: 'Winter', color: 'winter', count: 1 }],
  })
  expect(finishedRows[9]?.parts).toEqual([{ name: 'Fall', color: 'fall', count: 1 }])
})

test('a finish date without a month is counted, but missing from the months', () => {
  const { finished, finishedRows, undated } = profileOf(LIST, 2024)
  expect(finished).toBe(2)
  expect(undated).toBe(1)
  expect(totals(finishedRows)).toMatchObject({ 'May 2024': 1, 'January 2024': 0 })
})

test('the all-time chart keeps years without any title, so gaps stay visible', () => {
  const { finishedRows } = profileOf(LIST, 'all')
  expect(totals(finishedRows)).toEqual({ 2024: 1, 2025: 0, 2026: 2 })
  expect(finishedRows[2]?.parts.map(({ count }) => count)).toEqual([1, 0, 0, 1])
})

test('genres and studios are ranked by finished titles', () => {
  const { genreRows, studioRows, scoreRows } = profileOf(LIST, 'all')
  expect(genreRows.map(({ name }) => name)).toEqual(['Action', 'Drama', 'Mystery'])
  expect(totals(studioRows)).toEqual({ OLM: 4 })
  expect(totals(scoreRows)).toMatchObject({ 'Score 6': 1, 'Score 8': 3, 'Score 10': 1, 'Score 1': 0 })
})

test('an empty list has no charts and no mean', () => {
  expect(profileOf([], 'all')).toMatchObject({ finished: 0, mean: null, finishedRows: [], genreRows: [] })
})

test('a year is compared with the one before', () => {
  expect(compare(12, 9, 2025)).toBe('3 more than 2025')
  expect(compare(9, 12, 2025)).toBe('3 fewer than 2025')
  expect(compare(9, 9, 2025)).toBe('Same as 2025')
  expect(compare(7.46, 7.2, 2025, { digits: 1, more: 'higher', fewer: 'lower' })).toBe('0.3 higher than 2025')
})
