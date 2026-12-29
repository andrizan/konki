import { expect, test } from 'vitest'

import type { Anime } from '@/lib/anime'
import { paginate } from '@/lib/paginate'

import { filterAnime, NO_FILTERS, readListParams, shownGenres, sortAnime, tagsOf, valuesOf } from './list'

const anime = (title: string, rest: Partial<Anime> = {}): Anime => ({
  id: 1,
  malId: null,
  anilistId: null,
  title,
  nativeTitle: null,
  cover: { color: null },
  genres: [],
  format: null,
  source: null,
  release: 'TBA',
  releaseOrder: null,
  episodes: null,
  minutes: null,
  studios: [],
  members: 0,
  status: null,
  ...rest,
})

const LIST = [
  anime('Pokémon Horizons', { genres: ['Adventure'], studios: ['OLM'] }),
  anime('Kanata Kara', { nativeTitle: '彼方から', genres: ['Romance', 'Adventure'] }),
]

const names = (list: Anime[]) => list.map(({ title }) => title)

const titles = (query: string) => names(filterAnime(LIST, { ...NO_FILTERS, query }))

test('search ignores case, accents, and word order', () => {
  expect(titles('POKEMON')).toEqual(['Pokémon Horizons'])
  expect(titles('kara kanata')).toEqual(['Kanata Kara'])
})

test('search covers native titles, genres, and studios', () => {
  expect(titles('彼方')).toEqual(['Kanata Kara'])
  expect(titles('olm adventure')).toEqual(['Pokémon Horizons'])
  expect(titles('adventure')).toHaveLength(2)
  expect(titles('  ')).toHaveLength(2)
  expect(titles('missing')).toEqual([])
})

test('format and status narrow the list together with the search', () => {
  const list = [
    anime('A', { format: 'TV', status: 'Airing' }),
    anime('B', { format: 'TV', status: 'Finished' }),
    anime('C', { format: 'Movie', status: 'Finished' }),
    anime('D'),
  ]
  expect(names(filterAnime(list, { ...NO_FILTERS, format: 'TV' }))).toEqual(['A', 'B'])
  expect(names(filterAnime(list, { ...NO_FILTERS, format: 'TV', status: 'Finished' }))).toEqual(['B'])
  expect(names(filterAnime(list, { ...NO_FILTERS, query: 'c', status: 'Finished' }))).toEqual(['C'])
})

test('a genre or studio filter needs the whole name', () => {
  const list = [
    anime('A', { genres: ['Fantasy', 'Drama'], studios: ['OLM'] }),
    anime('B', { genres: ['Urban Fantasy'], studios: ['Shaft', 'Sunrise'] }),
    anime('C', { genres: ['Drama'], studios: ['Sunrise'] }),
  ]
  expect(names(filterAnime(list, { ...NO_FILTERS, genre: 'Fantasy' }))).toEqual(['A'])
  expect(names(filterAnime(list, { ...NO_FILTERS, studio: 'Sunrise' }))).toEqual(['B', 'C'])
  expect(names(filterAnime(list, { ...NO_FILTERS, genre: 'Drama', studio: 'Sunrise' }))).toEqual(['C'])
  expect(tagsOf(list, 'genres')).toEqual(new Set(['Fantasy', 'Drama', 'Urban Fantasy']))
})

test('a row shows three genres, and always the one that is filtered on', () => {
  const genres = ['Drama', 'Historical', 'Medical', 'Mystery']
  expect(shownGenres(genres, null)).toEqual(['Drama', 'Historical', 'Medical'])
  expect(shownGenres(genres, 'Drama')).toEqual(['Drama', 'Historical', 'Medical'])
  expect(shownGenres(genres, 'Mystery')).toEqual(['Drama', 'Historical', 'Medical', 'Mystery'])
})

test('filter choices are the values that occur, without unknown ones', () => {
  const list = [anime('A', { format: 'TV' }), anime('B', { format: 'Movie' }), anime('C', { format: 'TV' }), anime('D')]
  expect(valuesOf(list, 'format')).toEqual(['Movie', 'TV'])
  expect(valuesOf(list, 'status')).toEqual([])
})

test('names sort without regard to case, accents, or leading punctuation', () => {
  const list = [anime('Zombie 10'), anime('"Oshi no Ko"'), anime('zombie 2'), anime('Édredon')]
  expect(names(sortAnime(list, 'name'))).toEqual(['Édredon', '"Oshi no Ko"', 'zombie 2', 'Zombie 10'])
  expect(names(sortAnime(list, 'name-desc'))).toEqual(['Zombie 10', 'zombie 2', '"Oshi no Ko"', 'Édredon'])
})

test('names sort word by word', () => {
  const list = [anime('Aoki Denshou'), anime('Ao no Hako'), anime('Ao Ashi')]
  expect(names(sortAnime(list, 'name'))).toEqual(['Ao Ashi', 'Ao no Hako', 'Aoki Denshou'])
})

test('titles without a release date come last in both directions', () => {
  const list = [
    anime('unknown'),
    anime('late', { releaseOrder: 20_261_204 }),
    anime('early', { releaseOrder: 20_261_002 }),
  ]
  expect(names(sortAnime(list, 'release'))).toEqual(['early', 'late', 'unknown'])
  expect(names(sortAnime(list, 'release-desc'))).toEqual(['late', 'early', 'unknown'])
})

test('members sort both ways, and equal titles keep their order', () => {
  const list = [anime('A', { members: 5 }), anime('B', { members: 9 }), anime('C', { members: 5 })]
  expect(names(sortAnime(list, 'members'))).toEqual(['B', 'A', 'C'])
  expect(names(sortAnime(list, 'members-asc'))).toEqual(['A', 'C', 'B'])
  expect(names(list)).toEqual(['A', 'B', 'C'])
})

test('pages stay within range', () => {
  const items = Array.from({ length: 31 }, (_, index) => index)
  expect(paginate(items, 3, 15)).toEqual({ items: [30], page: 3, pageCount: 3 })
  expect(paginate(items, 99, 15).page).toBe(3)
  expect(paginate([], 1, 15)).toEqual({ items: [], page: 1, pageCount: 1 })
})

test('unknown URL values fall back to the defaults', () => {
  expect(readListParams(new URLSearchParams('page=-2&size=1000&view=grid&sort=score'))).toEqual({
    ...NO_FILTERS,
    sort: 'members',
    view: 'list',
    size: 15,
    page: 1,
  })
  expect(
    readListParams(
      new URLSearchParams(
        'q=a&page=2&size=25&view=posters&sort=name&format=TV&status=Airing&genre=Sci-Fi&studio=P.A.+Works',
      ),
    ),
  ).toEqual({
    query: 'a',
    format: 'TV',
    status: 'Airing',
    genre: 'Sci-Fi',
    studio: 'P.A. Works',
    sort: 'name',
    view: 'posters',
    size: 25,
    page: 2,
  })
})
