import { expect, test } from 'vitest'

import type { Anime } from '@/lib/anime'
import { paginate } from '@/lib/paginate'

import { filterAnime, readListParams } from './list'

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

const titles = (query: string) => filterAnime(LIST, query).map(({ title }) => title)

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

test('pages stay within range', () => {
  const items = Array.from({ length: 31 }, (_, index) => index)
  expect(paginate(items, 3, 15)).toEqual({ items: [30], page: 3, pageCount: 3 })
  expect(paginate(items, 99, 15).page).toBe(3)
  expect(paginate([], 1, 15)).toEqual({ items: [], page: 1, pageCount: 1 })
})

test('unknown URL values fall back to the defaults', () => {
  expect(readListParams(new URLSearchParams('page=-2&size=1000&view=grid'))).toEqual({
    query: '',
    view: 'list',
    size: 15,
    page: 1,
  })
  expect(readListParams(new URLSearchParams('q=a&page=2&size=25&view=posters'))).toEqual({
    query: 'a',
    view: 'posters',
    size: 25,
    page: 2,
  })
})
