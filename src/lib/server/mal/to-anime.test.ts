import { expect, test } from 'vitest'

import { type MalAnime, toSeasonList } from './to-anime'

const FALL = { year: 2026, season: 'fall' } as const

const show = (rest: Partial<MalAnime> = {}): MalAnime => ({
  id: 52_991,
  title: 'Sousou no Frieren',
  main_picture: { medium: 'm.jpg', large: 'l.jpg' },
  alternative_titles: { ja: '葬送のフリーレン' },
  start_date: '2026-10-02',
  start_season: FALL,
  genres: [{ name: 'Adventure' }, { name: 'Drama' }, { name: 'Fantasy' }, { name: 'Shounen' }],
  media_type: 'tv',
  status: 'currently_airing',
  num_episodes: 28,
  average_episode_duration: 1470,
  source: 'web_manga',
  studios: [{ name: 'Madhouse' }],
  num_list_users: 1000,
  ...rest,
})

test('MyAnimeList fields become a season entry', () => {
  expect(toSeasonList([show()], FALL)).toEqual([
    {
      id: 52_991,
      malId: 52_991,
      anilistId: null,
      title: 'Sousou no Frieren',
      nativeTitle: '葬送のフリーレン',
      cover: { src: 'm.jpg', srcSet: 'm.jpg 225w, l.jpg 425w', color: null },
      genres: ['Adventure', 'Drama', 'Fantasy', 'Shounen'],
      format: 'TV',
      source: 'Web manga',
      release: '2 Oct 2026',
      releaseOrder: 20_261_002,
      episodes: 28,
      minutes: 25,
      studios: ['Madhouse'],
      members: 1000,
      status: 'Airing',
    },
  ])
})

test('only shows that start in the season are listed', () => {
  const shows = [
    show({ id: 1 }),
    show({ id: 2, start_season: { year: 1999, season: 'fall' } }),
    show({ id: 3, media_type: 'music' }),
    show({ id: 4, media_type: 'cm' }),
    show({ id: 5, media_type: 'pv' }),
  ]
  expect(toSeasonList(shows, FALL).map(({ id }) => id)).toEqual([1])
})

test('adult titles are left out', () => {
  expect(
    toSeasonList([show({ id: 1, rating: 'rx' }), show({ id: 2, rating: 'r+' })], FALL).map(({ id }) => id),
  ).toEqual([2])
})

test('zero and missing values count as unknown', () => {
  const unannounced: MalAnime = {
    id: 1,
    title: 'mofusand',
    alternative_titles: { ja: '' },
    start_season: FALL,
    media_type: 'tv_special',
    status: 'not_yet_aired',
    num_episodes: 0,
    average_episode_duration: 0,
    num_list_users: 0,
  }
  expect(toSeasonList([unannounced], FALL)).toMatchObject([
    {
      nativeTitle: null,
      cover: { color: null },
      genres: [],
      format: 'TV special',
      source: null,
      release: 'TBA',
      releaseOrder: null,
      episodes: null,
      minutes: null,
      studios: [],
      status: 'Not yet aired',
    },
  ])
})
