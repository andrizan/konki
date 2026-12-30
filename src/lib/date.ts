import dayjs, { type Dayjs } from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

// The only file that imports dayjs. All math is done in UTC. Air times render in UTC on the server and switch to the
// device's own UTC offset once the page is running in the browser.

export type Zone = 'utc' | 'device'

export type PartialDate = { year: number | null; month: number | null; day: number | null }

const DAY_KEY = 'YYYY-MM-DD'

const at = (unix: number, zone: Zone): Dayjs => (zone === 'utc' ? dayjs.unix(unix).utc() : dayjs.unix(unix))

const now = (zone: Zone): Dayjs => (zone === 'utc' ? dayjs.utc() : dayjs())

export const currentYear = (zone: Zone = 'utc') => now(zone).year()

/** Zero-based: January is 0. */
export const currentMonth = () => now('utc').month()

export const today = (zone: Zone) => now(zone).format(DAY_KEY)

export const dayKey = (unix: number, zone: Zone) => at(unix, zone).format(DAY_KEY)

export const clock = (unix: number, zone: Zone) => at(unix, zone).format('HH:mm')

/** For example "Thu 22:00". Adds the date when that day is more than a week away. */
export const airTime = (unix: number, zone: Zone) =>
  at(unix, zone).format(daysBetween(today(zone), dayKey(unix, zone)) < 7 ? 'ddd HH:mm' : 'ddd D MMM HH:mm')

/** For example "Friday 1 Jan, 19:00". */
export const longAirTime = (unix: number, zone: Zone) => at(unix, zone).format('dddd D MMM, HH:mm')

/** For example "UTC+7", "UTC+5:30", or "UTC". */
export function offsetLabel(zone: Zone): string {
  const minutes = now(zone).utcOffset()
  if (minutes === 0) return 'UTC'
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60]
  return `UTC${minutes > 0 ? '+' : '-'}${hours}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`
}

export const addDays = (day: string, amount: number) => dayjs.utc(day).add(amount, 'day').format(DAY_KEY)

/** True once the given moment has passed. */
export const isPast = (unix: number) => unix <= now('utc').unix()

/** The Monday of the week that contains the given day. */
export const mondayOf = (day: string) => addDays(day, -((dayjs.utc(day).day() + 6) % 7))

export const daysBetween = (from: string, to: string) => dayjs.utc(to).diff(dayjs.utc(from), 'day')

export const isDay = (value: string) => dayjs.utc(value).isValid() && dayjs.utc(value).format(DAY_KEY) === value

/** Unix seconds at 00:00 UTC on the given day. */
export const startOfDay = (day: string) => dayjs.utc(day).unix()

export const formatDay = (day: string, format: 'D' | 'dddd' | 'ddd' | 'D MMM' | 'D MMM YYYY' | 'MMM' | 'MMMM YYYY') =>
  dayjs.utc(day).format(format)

/** Reads "2026", "2026-10", or "2026-10-02". */
export function parsePartialDate(value = ''): PartialDate {
  const [year = null, month = null, day = null] = value.split('-').map((part) => Number(part) || null)
  return { year, month, day }
}

/**
 * Number to sort by, for example 20261002. An unknown day or month counts as later than any known one, so "Oct 2026"
 * follows the exact dates in October. Null when there is no date at all.
 */
export const partialDateOrder = ({ year, month, day }: PartialDate) =>
  year ? year * 10_000 + (month ?? 13) * 100 + (day ?? 32) : null

/** Release dates can be incomplete; show as much as is known. */
export function formatPartialDate({ year, month, day }: PartialDate): string {
  if (!year) return 'TBA'
  if (!month) return String(year)
  return dayjs.utc(`${year}-${month}-${day ?? 1}`).format(day ? 'D MMM YYYY' : 'MMM YYYY')
}

/** For example "2 Oct to 18 Dec 2026". The year is written once when both dates share it. */
export function formatDateRange(from: PartialDate, to: PartialDate): string {
  const [start, end] = [formatPartialDate(from), formatPartialDate(to)]
  if (!to.year || start === end) return start
  const isSameYear = from.month !== null && from.year === to.year
  return `${isSameYear ? start.replace(` ${from.year}`, '') : start} to ${end}`
}
