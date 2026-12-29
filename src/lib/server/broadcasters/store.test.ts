import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

import type { D1Database } from '@cloudflare/workers-types'
import { beforeEach, expect, test } from 'vitest'

import { findBroadcasters, saveSeason } from './store'

const MIGRATIONS = new URL('../../../../migrations/', import.meta.url)
const FALL = { year: 2026, season: 'fall' } as const
const SUMMER = { year: 2026, season: 'summer' } as const

/** The part of D1 that the store uses, on the SQLite that comes with Node. */
function openDatabase(): D1Database {
  const sqlite = new DatabaseSync(':memory:')
  for (const file of readdirSync(MIGRATIONS).toSorted()) sqlite.exec(readFileSync(new URL(file, MIGRATIONS), 'utf8'))
  const prepare = (sql: string, values: SQLInputValue[] = []) => ({
    bind: (...bound: SQLInputValue[]) => prepare(sql, bound),
    all: () => Promise.resolve({ results: sqlite.prepare(sql).all(...values) }),
  })
  const batch = (statements: ReturnType<typeof prepare>[]) =>
    Promise.all(statements.map((statement) => statement.all()))
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return { prepare, batch } as unknown as D1Database
}

let db: D1Database
beforeEach(() => {
  db = openDatabase()
})

const link = (name: string) => ({ name, url: `https://example.com/${name}` })

test('finds what was saved, by title', async () => {
  await saveSeason(db, FALL, [
    { malId: 1, broadcasters: [link('Vidio')] },
    { malId: 2, broadcasters: [link('Bstation')] },
  ])
  expect(await findBroadcasters(db, 1)).toEqual([link('Vidio')])
  expect(await findBroadcasters(db, 3)).toEqual([])
})

test('broadcasters with a link come first, then by name', async () => {
  const broadcasters = [link('Vidio'), link('iQIYi'), { name: 'Bstation', url: null }, link('CATCHPLAY+')]
  await saveSeason(db, FALL, [{ malId: 1, broadcasters }])
  expect((await findBroadcasters(db, 1)).map(({ name }) => name)).toEqual(['CATCHPLAY+', 'iQIYi', 'Vidio', 'Bstation'])
})

test('saving a season again replaces it and leaves other seasons alone', async () => {
  await saveSeason(db, SUMMER, [{ malId: 1, broadcasters: [link('Vidio')] }])
  await saveSeason(db, FALL, [{ malId: 2, broadcasters: [link('Vidio'), { name: 'iQIYi', url: null }] }])
  await saveSeason(db, FALL, [{ malId: 2, broadcasters: [link('iQIYi')] }])
  expect(await findBroadcasters(db, 1)).toEqual([link('Vidio')])
  expect(await findBroadcasters(db, 2)).toEqual([link('iQIYi')])
})

test('a title that moves to another season is not listed twice', async () => {
  await saveSeason(db, SUMMER, [{ malId: 1, broadcasters: [link('Vidio')] }])
  await saveSeason(db, FALL, [{ malId: 1, broadcasters: [link('Vidio')] }])
  expect(await findBroadcasters(db, 1)).toEqual([link('Vidio')])
})

test('an empty season keeps what is there', async () => {
  await saveSeason(db, FALL, [{ malId: 1, broadcasters: [link('Vidio')] }])
  await saveSeason(db, FALL, [])
  expect(await findBroadcasters(db, 1)).toEqual([link('Vidio')])
})
