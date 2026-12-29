import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { type ListEntry, toPlanned } from '@/lib/list'

import { countEpisodes, describeEpisodes, episodePage, markEpisode, pageCount, pageOfEpisode } from './episodes'

const NOW = 1_798_500_000

const schedule = { episodes: null, airTimes: {}, next: null }

beforeEach(() => {
  vi.useFakeTimers({ now: NOW * 1000 })
})
afterEach(() => {
  vi.useRealTimers()
})

test('every episode of a finished title is out, even before AniList answers', () => {
  expect(countEpisodes({ episodes: 12, status: 'finished' }, null)).toEqual({ known: 12, aired: 12 })
})

test('a running title counts up to the next episode', () => {
  const next = { episode: 10, airsAt: NOW + 100 }
  expect(
    countEpisodes({ episodes: null, status: 'airing' }, { ...schedule, airTimes: { 13: NOW + 900 }, next }),
  ).toEqual({
    known: 13,
    aired: 9,
  })
  expect(countEpisodes({ episodes: 24, status: 'airing' }, { ...schedule, next })).toEqual({ known: 24, aired: 9 })
})

test('it is unknown what is out until AniList answers', () => {
  expect(countEpisodes({ episodes: 24, status: 'airing' }, null)).toEqual({ known: 24, aired: null })
  expect(countEpisodes({ episodes: null, status: 'airing' }, null)).toEqual({ known: 0, aired: null })
})

test('nothing is out before the premiere, and AniList knows the length earlier', () => {
  expect(countEpisodes({ episodes: null, status: 'upcoming' }, null)).toEqual({ known: 0, aired: 0 })
  expect(countEpisodes({ episodes: null, status: 'upcoming' }, { ...schedule, episodes: 12 })).toEqual({
    known: 12,
    aired: 0,
  })
})

test('AniList can be ahead of MyAnimeList after a premiere', () => {
  const next = { episode: 2, airsAt: NOW + 100 }
  expect(countEpisodes({ episodes: 12, status: 'upcoming' }, { ...schedule, next }).aired).toBe(1)
})

test('without a next episode the last air time decides, and without air times nothing is held back', () => {
  const airTimes = { 1: NOW - 200, 2: NOW - 100, 3: NOW + 100 }
  expect(countEpisodes({ episodes: 12, status: 'airing' }, { ...schedule, airTimes }).aired).toBe(2)
  expect(countEpisodes({ episodes: 12, status: 'airing' }, schedule).aired).toBe(12)
})

test('up to 26 episodes fit on one page, longer titles are split', () => {
  expect(pageCount(26)).toBe(1)
  expect(episodePage(26, 0)).toHaveLength(26)
  expect(pageCount(64)).toBe(3)
  expect(episodePage(64, 0)).toHaveLength(24)
  expect(episodePage(64, 2)).toEqual(Array.from({ length: 16 }, (_, index) => 49 + index))
  expect(episodePage(0, 0)).toEqual([])
})

test('a long title opens at the episode to watch next', () => {
  expect(pageOfEpisode(1, 1226)).toBe(0)
  expect(pageOfEpisode(24, 1226)).toBe(0)
  expect(pageOfEpisode(25, 1226)).toBe(1)
  expect(pageOfEpisode(1226, 1226)).toBe(51)
  expect(pageOfEpisode(9999, 1226)).toBe(51)
  expect(pageOfEpisode(26, 26)).toBe(0)
})

const describe = (status: 'finished' | 'airing' | 'upcoming', known: number, aired: number | null, next = 0) =>
  describeEpisodes({ status, format: 'TV' }, { known, aired }, next ? { episode: next, airsAt: 1_798_804_800 } : null)

test('the heading says what is out and what comes next', () => {
  expect(describe('airing', 13, 9, 10)).toBe('Episode 10 airs Friday 1 Jan, 19:00')
  expect(describe('upcoming', 12, 0, 1)).toBe('Starts Friday 1 Jan, 19:00')
  expect(describe('finished', 12, 12)).toBe('All 12 episodes have aired')
  expect(describe('airing', 24, 12)).toBe('12 episodes have aired')
  expect(describe('airing', 24, null)).toBe('Episodes')
  expect(describe('upcoming', 12, 0)).toBe('Not out yet')
  expect(describe('finished', 1, 1)).toBe('The episode is out')
  expect(describeEpisodes({ status: 'finished', format: 'Movie' }, { known: 1, aired: 1 }, null)).toBe(
    'The movie is out',
  )
})

const TODAY = '2026-12-29'

const entry = (rest: Partial<ListEntry> = {}): ListEntry => ({
  ...toPlanned(1, {
    title: 'Title',
    nativeTitle: null,
    cover: { color: null },
    genres: [],
    studios: [],
    episodes: 12,
    minutes: 24,
  }),
  status: 'watching',
  watched: 9,
  ...rest,
})

test('marking an episode covers all earlier ones, and marking it again takes it back', () => {
  expect(markEpisode(entry(), 11, TODAY)).toMatchObject({ after: { watched: 11 }, notice: 'Saved, episode 11' })
  expect(markEpisode(entry(), 9, TODAY)).toMatchObject({ after: { watched: 8 }, notice: 'Saved, episode 8' })
  expect(markEpisode(entry({ watched: 1 }), 1, TODAY)).toMatchObject({
    after: { watched: 0, status: 'watching' },
    notice: 'Saved, no episodes watched',
  })
})

test('the last episode completes a title, and taking one back reopens it', () => {
  expect(markEpisode(entry(), 12, TODAY)).toMatchObject({
    after: { watched: 12, status: 'completed', finishedOn: TODAY },
    notice: 'Finished, moved to Completed',
  })
  const completed = entry({ status: 'completed', watched: 12, finishedOn: '2020-01-01' })
  expect(markEpisode(completed, 12, TODAY)).toMatchObject({
    after: { watched: 11, status: 'watching', finishedOn: '2020-01-01' },
    notice: 'Moved to Watching, episode 11',
  })
})
