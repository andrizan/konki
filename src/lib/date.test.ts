import { afterEach, expect, test, vi } from 'vitest'

import {
  airTime,
  clock,
  dayKey,
  formatDateRange,
  formatPartialDate,
  isDay,
  mondayOf,
  offsetLabel,
  parsePartialDate,
  partialDateOrder,
} from './date'

// 2026-12-28 17:30 UTC, already the next day in Jakarta (see TZ in vitest.config.ts).
const EVENING_UTC = 1_798_479_000

test('air times follow the device UTC offset', () => {
  expect(clock(EVENING_UTC, 'utc')).toBe('17:30')
  expect(clock(EVENING_UTC, 'device')).toBe('00:30')
  expect(dayKey(EVENING_UTC, 'utc')).toBe('2026-12-28')
  expect(dayKey(EVENING_UTC, 'device')).toBe('2026-12-29')
})

afterEach(() => vi.useRealTimers())

test('air times show the date once the weekday alone is ambiguous', () => {
  vi.useFakeTimers()
  vi.setSystemTime('2026-12-23T12:00:00Z')
  expect(airTime(EVENING_UTC, 'device')).toBe('Tue 00:30')
  vi.setSystemTime('2026-12-22T12:00:00Z')
  expect(airTime(EVENING_UTC, 'device')).toBe('Tue 29 Dec 00:30')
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

const order = (value?: string) => partialDateOrder(parsePartialDate(value))

test('incomplete release dates sort after the exact ones they could fall on', () => {
  const sorted = ['2026-10-02', '2026-10-31', '2026-10', '2026-11-01', '2026', '2027-01-01'].map((day) => order(day))
  expect(sorted).toEqual(sorted.toSorted((a, b) => Number(a) - Number(b)))
  expect(new Set(sorted).size).toBe(6)
  expect(order()).toBeNull()
})

test('partial dates are read from text', () => {
  expect(parsePartialDate('2026-10-02')).toEqual({ year: 2026, month: 10, day: 2 })
  expect(parsePartialDate('2026-12')).toEqual({ year: 2026, month: 12, day: null })
  expect(parsePartialDate('2027')).toEqual({ year: 2027, month: null, day: null })
  expect(parsePartialDate(undefined)).toEqual({ year: null, month: null, day: null })
})

test('only real dates are accepted', () => {
  expect(isDay('2026-12-28')).toBe(true)
  expect(isDay('2026-02-30')).toBe(false)
  expect(isDay('nonsense')).toBe(false)
})

const range = (from?: string, to?: string) => formatDateRange(parsePartialDate(from), parsePartialDate(to))

test('a date range names a shared year once', () => {
  expect(range('2026-10-02', '2026-12-18')).toBe('2 Oct to 18 Dec 2026')
  expect(range('2009-04-05', '2010-07-04')).toBe('5 Apr 2009 to 4 Jul 2010')
  expect(range('2026-10-02', '2026-10-02')).toBe('2 Oct 2026')
  expect(range('1998')).toBe('1998')
  expect(range('1998', '1998-12')).toBe('1998 to Dec 1998')
})
