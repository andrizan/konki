import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { startOfDay } from '@/lib/date'
import { seasonPath } from '@/lib/season'

import { seasonToRefresh } from './season-to-refresh'

const HOUR = 3_600_000
const MIDNIGHT_IN_JAKARTA = startOfDay('2026-12-29') * 1000 + 17 * HOUR

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(MIDNIGHT_IN_JAKARTA)
})
afterEach(() => vi.useRealTimers())

const at = (minute: number, night = 0) =>
  seasonPath(seasonToRefresh(MIDNIGHT_IN_JAKARTA + minute * 60_000 + night * 24 * HOUR))

test('the first runs of a night take the current, next, and previous season', () => {
  expect([0, 1, 2].map((minute) => at(minute))).toEqual([
    '/season/2026/fall',
    '/season/2027/winter',
    '/season/2026/summer',
  ])
})

test('the last run of a night goes through every older season', () => {
  // Winter 1970 up to spring 2026.
  const older = 56 * 4 + 2
  const nights = new Set(Array.from({ length: older }, (_, night) => at(3, night)))
  expect(nights.size).toBe(older)
  expect(nights).toContain('/season/1970/winter')
  expect(nights).toContain('/season/2026/spring')
  expect(nights).not.toContain('/season/2026/summer')
})
