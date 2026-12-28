import { expect, test } from 'vitest'

import { type AiringSchedule, toAirings } from './airing'
import { enumLabel } from './labels'
import { type SeasonMedia, toAnime } from './season-anime'

const schedule = (episode: number, isAdult = false): AiringSchedule => ({
  airingAt: 1000,
  episode,
  media: {
    id: 1,
    idMal: 2,
    isAdult,
    episodes: 12,
    title: { romaji: 'Title' },
    coverImage: { medium: 'm.jpg', large: 'l.jpg', extraLarge: 'xl.jpg', color: null },
  },
})

test('episodes released together become one entry', () => {
  const airings = toAirings([schedule(2), schedule(1), schedule(3)])
  expect(airings).toHaveLength(1)
  expect(airings[0]).toMatchObject({ firstEpisode: 1, lastEpisode: 3 })
})

test('adult titles are left out of the calendar', () => {
  expect(toAirings([schedule(1, true)])).toEqual([])
})

test('enums become readable text', () => {
  expect(enumLabel('TV_SHORT')).toBe('TV short')
  expect(enumLabel('LIGHT_NOVEL')).toBe('Light novel')
  expect(enumLabel(null)).toBeNull()
})

test('missing AniList fields survive the mapping', () => {
  const media: SeasonMedia = {
    id: 1,
    idMal: null,
    title: { romaji: 'mofusand', native: 'mofusand' },
    coverImage: { medium: 'm.jpg', large: 'l.jpg', extraLarge: 'xl.jpg', color: null },
    genres: [],
    format: null,
    source: null,
    startDate: { year: null, month: null, day: null },
    episodes: null,
    duration: null,
    studios: { nodes: [] },
    popularity: 0,
    status: null,
  }
  expect(toAnime(media)).toMatchObject({ malId: null, nativeTitle: null, format: null, release: 'TBA', studios: [] })
})
