import { afterEach, expect, test, vi } from 'vitest'

import type { Airing } from '@/lib/anilist/airing'

import { fetchMissingMalIds, findTitle, type SeasonTitle } from './mal-ids'

const KENJA: SeasonTitle = {
  malId: 63998,
  title: 'Around 40 Kenja no Isekai Seikatsu Nikki',
  nativeTitle: 'アラフォー賢者の異世界生活日記',
}
const PUNI: SeasonTitle = { malId: 63823, title: 'Punirunes: Puni 4', nativeTitle: 'ぷにるんず ぷに4' }
const GODZILLA: SeasonTitle = {
  malId: 64502,
  title: 'Chibi Godzilla no Gyakushuu 4th Season',
  nativeTitle: 'ちびゴジラの逆襲',
}
const YOMEIRI: SeasonTitle = { malId: 1, title: 'Hotaru no Yomeiri', nativeTitle: 'ホタルの嫁入り' }
const YOMEIRI_SHORT: SeasonTitle = {
  malId: 2,
  title: 'Hotaru no Yomeiri: Choitashi',
  nativeTitle: 'ホタルの嫁入り ちょい足し',
}

afterEach(() => vi.unstubAllGlobals())

test('a title is found by its Japanese name when the romanized names differ', () => {
  const show = { title: 'Arafou Kenja no Isekai Seikatsu Nikki', nativeTitle: 'アラフォー賢者の異世界生活日記' }
  expect(findTitle(show, [PUNI, KENJA])).toBe(KENJA)
})

test('width, spaces, and punctuation do not matter', () => {
  expect(findTitle({ title: 'Punirunes Puni 4', nativeTitle: 'ぷにるんず　ぷに４' }, [PUNI, KENJA])).toBe(PUNI)
})

test('a name that contains the other one counts when nothing else fits', () => {
  const show = { title: 'Chibi Godzilla no Gyakushuu Season 4', nativeTitle: 'ちびゴジラの逆襲 シーズン4' }
  expect(findTitle(show, [KENJA, GODZILLA])).toBe(GODZILLA)
})

test('the same name wins over a longer one', () => {
  expect(findTitle(YOMEIRI, [YOMEIRI_SHORT, YOMEIRI])).toBe(YOMEIRI)
})

test('nothing is picked when several titles fit, or when the name is too short to tell', () => {
  expect(findTitle({ title: 'Hotaru', nativeTitle: 'ホタルの嫁入' }, [YOMEIRI, YOMEIRI_SHORT])).toBeNull()
  expect(findTitle({ title: 'Mer', nativeTitle: null }, [{ malId: 3, title: 'Summer', nativeTitle: null }])).toBeNull()
})

const airing = (rest: Partial<Airing>): Airing => ({
  anilistId: 1,
  malId: null,
  title: 'Title',
  nativeTitle: null,
  season: { year: 2027, season: 'winter' },
  cover: { color: null },
  airsAt: 0,
  firstEpisode: 1,
  lastEpisode: 1,
  totalEpisodes: null,
  ...rest,
})

/** `linked` holds the MyAnimeList ids that AniList already gave to a title. */
function stubApis(titles: SeasonTitle[], linked: number[] = []) {
  const fetch = vi.fn<(url: string) => Promise<Response>>(async (url) =>
    url.startsWith('/api/')
      ? Response.json(titles)
      : Response.json({ data: { p1: { media: linked.map((idMal) => ({ id: 900, idMal })) } } }),
  )
  vi.stubGlobal('fetch', fetch)
  return () => fetch.mock.calls.map(([url]) => url)
}

test('missing ids are looked up once per season', async () => {
  const urls = stubApis([KENJA, PUNI])
  const ids = await fetchMissingMalIds([
    airing({ anilistId: 211258, nativeTitle: KENJA.nativeTitle }),
    airing({ anilistId: 216860, nativeTitle: PUNI.nativeTitle }),
    airing({ anilistId: 5, malId: 6 }),
  ])
  expect(ids).toEqual(
    new Map([
      [211258, 63998],
      [216860, 63823],
    ]),
  )
  expect(urls()).toEqual(['/api/season/2027/winter', 'https://graphql.anilist.co'])
})

test('a title that belongs to another show on AniList is not used', async () => {
  stubApis([YOMEIRI_SHORT], [YOMEIRI_SHORT.malId])
  expect(await fetchMissingMalIds([airing({ title: YOMEIRI.title, nativeTitle: YOMEIRI.nativeTitle })])).toEqual(
    new Map(),
  )
})

test('a season that cannot be loaded leaves its titles without an id', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn<() => Promise<Response>>(async () => new Response(null, { status: 503 })),
  )
  expect(await fetchMissingMalIds([airing({ nativeTitle: KENJA.nativeTitle })])).toEqual(new Map())
})
