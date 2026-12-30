import { expect, test } from 'vitest'

import type { Airing } from '@/lib/anilist/airing'

import { episodeLabel, groupByDay, readWeek } from './week'

const airing = (airsAt: number, rest: Partial<Airing> = {}): Airing => ({
  anilistId: airsAt,
  malId: null,
  title: 'Title',
  nativeTitle: null,
  season: null,
  cover: { color: null },
  airsAt,
  firstEpisode: 3,
  lastEpisode: 3,
  totalEpisodes: null,
  ...rest,
})

test('shows land on the day they air in the given zone', () => {
  // Monday 2026-12-28 17:30 UTC is Tuesday 00:30 in Jakarta.
  const shows = [airing(1_798_479_000)]
  const daysWithShows = (zone: 'utc' | 'device') =>
    groupByDay(shows, '2026-12-28', zone)
      .filter(({ airings }) => airings.length > 0)
      .map(({ key }) => key)
  expect(daysWithShows('utc')).toEqual(['2026-12-28'])
  expect(daysWithShows('device')).toEqual(['2026-12-29'])
})

test('a week always has seven days', () => {
  expect(groupByDay([], '2026-12-28', 'utc').map(({ key }) => key)).toEqual([
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ])
})

test('the week in the URL snaps to Monday and falls back to the current week', () => {
  expect(readWeek('2027-01-06', '2026-12-28')).toBe('2027-01-04')
  expect(readWeek(null, '2026-12-28')).toBeNull()
  expect(readWeek('soon', '2026-12-28')).toBeNull()
  expect(readWeek('1999-01-01', '2026-12-28')).toBeNull()
})

test('episode labels cover single, batch, and unknown totals', () => {
  expect(episodeLabel(airing(0))).toBe('Ep 3')
  expect(episodeLabel(airing(0, { totalEpisodes: 12 }))).toBe('Ep 3 of 12')
  expect(episodeLabel(airing(0, { firstEpisode: 1, lastEpisode: 12, totalEpisodes: 12 }))).toBe('Ep 1 to 12 of 12')
})
