import { expect, test } from 'vitest'

import { type MalListItem, toEntry, toRestore } from './to-entry'

const item = (status: Partial<MalListItem['list_status']> = {}): MalListItem => ({
  node: {
    id: 1,
    title: 'Title',
    genres: [{ name: 'Action' }, { name: 'Drama' }, { name: 'Mystery' }, { name: 'Seinen' }],
    num_episodes: 0,
    media_type: 'tv_special',
    studios: [{ name: 'OLM' }],
  },
  list_status: { status: 'watching', score: 8, num_episodes_watched: 3, is_rewatching: false, ...status },
})

test('a list item keeps every genre, because the profile counts them', () => {
  expect(toEntry(item({ finish_date: '2026-10' }))).toEqual({
    malId: 1,
    title: 'Title',
    nativeTitle: null,
    cover: { color: null },
    genres: ['Action', 'Drama', 'Mystery', 'Seinen'],
    studios: ['OLM'],
    episodes: null,
    minutes: null,
    format: 'TV special',
    status: 'watching',
    score: 8,
    watched: 3,
    finishedOn: '2026-10',
  })
})

test('undoing a removal brings back notes, tags, and dates', () => {
  const { list_status } = item({ start_date: '2026-10-02', priority: 2, tags: ['a', 'b'], comments: 'Rewatch' })
  expect(toRestore(list_status)).toEqual({
    status: 'watching',
    score: 8,
    num_watched_episodes: 3,
    is_rewatching: false,
    start_date: '2026-10-02',
    priority: 2,
    tags: 'a,b',
    comments: 'Rewatch',
  })
})

test('empty fields are left out of the restore', () => {
  expect(toRestore(item({ priority: 0, tags: [], comments: '' }).list_status)).toEqual({
    status: 'watching',
    score: 8,
    num_watched_episodes: 3,
    is_rewatching: false,
  })
})
