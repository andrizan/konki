import { expect, test } from 'vitest'

import { hasLockedEpisodes, isFollowed, type ListEntry, toPlanned, toUpdate, withStatus, withWatched } from './list'

const TODAY = '2026-12-28'

const entry = (rest: Partial<ListEntry> = {}): ListEntry => ({
  malId: 1,
  title: 'Title',
  nativeTitle: null,
  cover: { color: null },
  genres: [],
  studios: [],
  format: 'TV',
  episodes: 12,
  minutes: 24,
  status: 'watching',
  score: 0,
  watched: 3,
  finishedOn: null,
  ...rest,
})

test('the last episode completes a title', () => {
  expect(withWatched(entry({ watched: 11 }), 12, TODAY)).toMatchObject({
    status: 'completed',
    watched: 12,
    finishedOn: TODAY,
  })
  expect(withWatched(entry({ watched: 11, finishedOn: '2020-01-01' }), 12, TODAY).finishedOn).toBe('2020-01-01')
})

test('the episodes of a completed title are locked until its status changes', () => {
  const completed = entry({ status: 'completed', watched: 12, finishedOn: '2020-01-01' })
  expect(hasLockedEpisodes(completed)).toBe(true)
  expect(withWatched(completed, 11, TODAY)).toEqual(completed)

  const reopened = withStatus(completed, 'watching')
  expect(hasLockedEpisodes(reopened)).toBe(false)
  expect(withWatched(reopened, 11, TODAY)).toMatchObject({ status: 'watching', watched: 11 })
})

test('the first episode moves a planned title to watching', () => {
  expect(withWatched(entry({ status: 'plan_to_watch', watched: 0 }), 1, TODAY).status).toBe('watching')
})

test('titles without a known length never complete by themselves', () => {
  expect(withWatched(entry({ episodes: null, watched: 1000 }), 1001, TODAY)).toMatchObject({
    status: 'watching',
    watched: 1001,
  })
})

test('episodes never drop below zero', () => {
  expect(withWatched(entry({ watched: 0 }), -1, TODAY).watched).toBe(0)
})

test('choosing completed fills in the episodes but not the date', () => {
  expect(withStatus(entry(), 'completed')).toMatchObject({ watched: 12, finishedOn: null })
  expect(withStatus(entry({ episodes: null }), 'completed').watched).toBe(3)
  expect(withStatus(entry(), 'dropped').watched).toBe(3)
})

test('a title that was just added is planned and untouched', () => {
  const { status, score, watched, finishedOn } = toPlanned(1, entry({ score: 8 }))
  expect({ status, score, watched, finishedOn }).toEqual({
    status: 'plan_to_watch',
    score: 0,
    watched: 0,
    finishedOn: null,
  })
})

test('dropped titles are not followed', () => {
  expect(isFollowed(entry())).toBe(true)
  expect(isFollowed(entry({ status: 'dropped' }))).toBe(false)
  expect(isFollowed(undefined)).toBe(false)
})

test('an update only holds what changed', () => {
  expect(toUpdate(entry(), entry({ score: 8 }))).toEqual({ score: 8 })
  expect(toUpdate(entry(), entry())).toEqual({})
  expect(toUpdate(null, entry({ status: 'plan_to_watch', watched: 0 }))).toEqual({ status: 'plan_to_watch' })
  expect(toUpdate(entry({ finishedOn: TODAY }), entry())).toEqual({ finish_date: '' })
})
