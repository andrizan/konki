import { expect, test } from 'vitest'

import { type ExtrasMedia, toExtras } from './anime-extras'

const person = (id: number, full: string, native: string | null = null) => ({
  id,
  name: { full, native },
  image: { medium: `${id}.jpg` },
})

const media = (rest: Partial<ExtrasMedia> = {}): ExtrasMedia => ({
  id: 195_516,
  episodes: 12,
  nextAiringEpisode: null,
  airingSchedule: { nodes: [] },
  trailer: null,
  externalLinks: [],
  characters: { pageInfo: { hasNextPage: false }, edges: [] },
  staff: { edges: [] },
  recommendations: { nodes: [] },
  ...rest,
})

const suggestion = (id: number, rest: object = {}) => ({
  rating: 5,
  mediaRecommendation: {
    idMal: id,
    type: 'ANIME',
    isAdult: false,
    title: { romaji: `Title ${id}` },
    format: 'TV',
    startDate: { year: 2012 },
    coverImage: { medium: 'm', large: 'l', extraLarge: 'x', color: null },
    ...rest,
  },
})

test('air times are looked up by episode', () => {
  const extras = toExtras(
    media({
      nextAiringEpisode: { episode: 3, airingAt: 300 },
      airingSchedule: {
        nodes: [
          { episode: 2, airingAt: 200 },
          { episode: 3, airingAt: 300 },
        ],
      },
    }),
  )
  expect(extras.airTimes).toEqual({ 2: 200, 3: 300 })
  expect(extras.next).toEqual({ episode: 3, airsAt: 300 })
})

const link = (site: string, rest: object = {}) => ({
  site,
  url: `https://${site}.example`,
  type: 'STREAMING',
  isDisabled: false,
  ...rest,
})

test('streaming services are listed once, without closed and unsafe links', () => {
  const externalLinks = [
    link('Netflix'),
    link('Twitter', { type: 'SOCIAL' }),
    link('Crunchyroll', { isDisabled: true }),
    link('Netflix', { url: 'https://other.example' }),
    link('Odd', { url: 'javascript:alert(1)' }),
  ]
  expect(toExtras(media({ externalLinks })).streaming).toEqual([{ name: 'Netflix', url: 'https://Netflix.example' }])
})

test('staff is grouped by the main roles, in the order of the credits', () => {
  const edges = [
    { role: 'Music', node: person(1, 'Composer A') },
    { role: 'Original Story', node: person(2, 'Writer') },
    { role: 'Theme Song Performance (OP)', node: person(3, 'Singer') },
    { role: 'Director', node: person(4, 'Director') },
    { role: 'Music ', node: person(5, 'Composer B') },
    { role: 'Original Creator', node: person(2, 'Writer') },
  ]
  expect(toExtras(media({ staff: { edges } })).staff).toEqual([
    { role: 'Original creator', people: [{ id: 2, name: 'Writer' }] },
    { role: 'Director', people: [{ id: 4, name: 'Director' }] },
    {
      role: 'Music',
      people: [
        { id: 1, name: 'Composer A' },
        { id: 5, name: 'Composer B' },
      ],
    },
  ])
})

test('characters come with their first voice actor, if there is one', () => {
  const edges = [
    {
      role: 'MAIN',
      node: person(1, 'Maomao', '猫猫'),
      voiceActors: [person(10, 'Aoi Yuuki', '悠木碧'), person(11, 'B')],
    },
    { role: 'SUPPORTING', node: person(2, 'Extra'), voiceActors: [] },
  ]
  const { cast, hasMoreCast } = toExtras(media({ characters: { pageInfo: { hasNextPage: true }, edges } }))
  expect(cast).toEqual([
    {
      id: 1,
      name: 'Maomao',
      image: '1.jpg',
      role: 'Main',
      voice: { name: 'Aoi Yuuki', nativeName: '悠木碧', image: '10.jpg' },
    },
    { id: 2, name: 'Extra', image: '2.jpg', role: 'Supporting', voice: null },
  ])
  expect(hasMoreCast).toBe(true)
})

test('recommendations need a page on Konki and more votes for than against', () => {
  const nodes = [
    suggestion(1),
    suggestion(2, { isAdult: true }),
    suggestion(3, { idMal: null }),
    suggestion(4, { type: 'MANGA' }),
    { ...suggestion(5), rating: 0 },
    { rating: 9, mediaRecommendation: null },
    ...[6, 7, 8, 9, 10, 11].map((id) => suggestion(id)),
  ]
  const { recommendations } = toExtras(media({ recommendations: { nodes } }))
  expect(recommendations.map(({ malId }) => malId)).toEqual([1, 6, 7, 8, 9, 10])
  expect(recommendations[0]).toMatchObject({ title: 'Title 1', info: 'TV, 2012' })
})

test('only a YouTube trailer can be played', () => {
  expect(toExtras(media({ trailer: { id: 'YvNvvUeCztE', site: 'youtube' } })).trailer).toBe('YvNvvUeCztE')
  expect(toExtras(media({ trailer: { id: 'x1', site: 'dailymotion' } })).trailer).toBeNull()
})
