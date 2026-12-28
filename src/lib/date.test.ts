import { expect, test } from 'vitest'

import { clock, dayKey, formatPartialDate, isDay, mondayOf, offsetLabel } from './date'

// 2026-12-28 17:30 UTC, already the next day in Jakarta (see TZ in vitest.config.ts).
const EVENING_UTC = 1_798_479_000

test('air times follow the device UTC offset', () => {
  expect(clock(EVENING_UTC, 'utc')).toBe('17:30')
  expect(clock(EVENING_UTC, 'device')).toBe('00:30')
  expect(dayKey(EVENING_UTC, 'utc')).toBe('2026-12-28')
  expect(dayKey(EVENING_UTC, 'device')).toBe('2026-12-29')
})

test('the offset label names the zone', () => {
  expect(offsetLabel('utc')).toBe('UTC')
  expect(offsetLabel('device')).toBe('UTC+7')
})

test('weeks start on Monday, also across a new year', () => {
  expect(mondayOf('2026-12-28')).toBe('2026-12-28')
  expect(mondayOf('2027-01-03')).toBe('2026-12-28')
})

test('incomplete release dates show what is known', () => {
  expect(formatPartialDate({ year: 2026, month: 10, day: 2 })).toBe('2 Oct 2026')
  expect(formatPartialDate({ year: 2027, month: 1, day: null })).toBe('Jan 2027')
  expect(formatPartialDate({ year: 2027, month: null, day: null })).toBe('2027')
  expect(formatPartialDate({ year: null, month: null, day: null })).toBe('TBA')
})

test('only real dates are accepted', () => {
  expect(isDay('2026-12-28')).toBe(true)
  expect(isDay('2026-02-30')).toBe(false)
  expect(isDay('nonsense')).toBe(false)
})
