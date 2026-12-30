import { formatDay, parsePartialDate } from '@/lib/date'
import { LIST_STATUSES, type ListEntry, type ListStatus } from '@/lib/list'
import { SEASONS, type SeasonId, seasonInfo, seasonOfMonth } from '@/lib/season'

export type Period = 'all' | number

export type Part = { name: string; color: SeasonId | ListStatus | 'ink'; count: number }

/** One bar of a chart and one row of its table. `tiny` is the label for narrow screens. */
export type Row = { name: string; short: string; tiny: string; parts: Part[] }

export type Profile = {
  finished: number
  episodes: number
  days: number
  mean: number | null
  /** The scope split by status. For a year that is always Completed, so only the whole list has a use for it. */
  statusRows: Row[]
  finishedRows: Row[]
  /** Finished titles that `finishedRows` leaves out, because their finish date is missing or incomplete. */
  undated: number
  formatRows: Row[]
  scoreRows: Row[]
  genreRows: Row[]
  studioRows: Row[]
}

const MINUTES_PER_DAY = 1440
const TOP = 8
const SCORES = Array.from({ length: 10 }, (_, index) => index + 1)
const MONTHS = Array.from({ length: 12 }, (_, index) => index)

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export const totalOf = ({ parts }: Pick<Row, 'parts'>) => sum(parts.map(({ count }) => count))

const finishOf = ({ status, finishedOn }: ListEntry) =>
  status === 'completed' && finishedOn ? parsePartialDate(finishedOn) : null

/** This year and every other one with a finished title, newest first. */
export function finishYears(entries: ListEntry[], thisYear: number): number[] {
  const years = new Set([thisYear, ...entries.map((entry) => finishOf(entry)?.year ?? null)])
  return [...years].filter((year) => year !== null).toSorted((a, b) => b - a)
}

type Finish = { year: number; month: number }

/** Finish dates that name a month, counted from zero like in the season helpers. */
const readFinishes = (entries: ListEntry[]): Finish[] =>
  entries.flatMap((entry) => {
    const { year, month } = finishOf(entry) ?? {}
    return year && month ? [{ year, month: month - 1 }] : []
  })

const monthRows = (finishes: Finish[], year: number): Row[] =>
  MONTHS.map((month) => {
    const day = `${year}-${String(month + 1).padStart(2, '0')}-01`
    const season = seasonOfMonth(month)
    const count = finishes.filter((finish) => finish.month === month).length
    return {
      name: formatDay(day, 'MMMM YYYY'),
      short: formatDay(day, 'MMM'),
      tiny: formatDay(day, 'MMM').slice(0, 1),
      parts: [{ name: seasonInfo(season).name, color: season, count }],
    }
  })

function yearRows(finishes: Finish[]): Row[] {
  if (finishes.length === 0) return []
  const years = finishes.map(({ year }) => year)
  const first = Math.min(...years)
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, index) => {
    const year = first + index
    const inYear = finishes.filter((finish) => finish.year === year)
    return {
      name: String(year),
      short: String(year),
      tiny: String(year).slice(2),
      parts: SEASONS.map(({ id, name }) => ({
        name,
        color: id,
        count: inYear.filter(({ month }) => seasonOfMonth(month) === id).length,
      })),
    }
  })
}

const plainRow = (name: string, count: number, short = name, color: Part['color'] = 'ink'): Row => ({
  name,
  short,
  tiny: short,
  parts: [{ name: 'Titles', color, count }],
})

function rank(names: string[]): Row[] {
  const counts = new Map<string, number>()
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1)
  return [...counts]
    .toSorted(([nameA, a], [nameB, b]) => b - a || nameA.localeCompare(nameB))
    .slice(0, TOP)
    .map(([name, count]) => plainRow(name, count))
}

/**
 * Numbers for one period. A year holds the titles finished in it. All time holds the whole list, so episodes and
 * scores of titles that are not finished count too.
 */
export function profileOf(entries: ListEntry[], period: Period): Profile {
  const scope = period === 'all' ? entries : entries.filter((entry) => finishOf(entry)?.year === period)
  const finished = scope.filter(({ status }) => status === 'completed')
  const scores = scope.map(({ score }) => score).filter((score) => score > 0)
  const finishes = readFinishes(finished)
  return {
    finished: finished.length,
    episodes: sum(scope.map(({ watched }) => watched)),
    days: sum(scope.map(({ watched, minutes }) => watched * (minutes ?? 0))) / MINUTES_PER_DAY,
    mean: scores.length > 0 ? sum(scores) / scores.length : null,
    statusRows: LIST_STATUSES.map(({ id, name }) =>
      plainRow(name, scope.filter(({ status }) => status === id).length, name, id),
    ),
    finishedRows: period === 'all' ? yearRows(finishes) : monthRows(finishes, period),
    undated: finished.length - finishes.length,
    formatRows: rank(finished.flatMap(({ format }) => format ?? [])),
    scoreRows: SCORES.map((score) =>
      plainRow(`Score ${score}`, scores.filter((value) => value === score).length, String(score)),
    ),
    genreRows: rank(finished.flatMap(({ genres }) => genres)),
    studioRows: rank(finished.flatMap(({ studios }) => studios)),
  }
}

/** A part of the whole in percent. Rounding never makes a title disappear, or a part look like everything. */
export function share(count: number, total: number): string {
  const percent = (count / total) * 100
  if (percent > 0 && percent < 1) return '<1%'
  if (percent > 99 && percent < 100) return '>99%'
  return `${Math.round(percent)}%`
}

type CompareOptions = { digits?: number; more?: string; fewer?: string }

/** For example "3 more than 2025". */
export function compare(
  now: number,
  before: number,
  year: number,
  { digits = 0, more = 'more', fewer = 'fewer' }: CompareOptions = {},
): string {
  // Compares the rounded numbers, because those are the ones on the page.
  const difference = Number(now.toFixed(digits)) - Number(before.toFixed(digits))
  const amount = Math.abs(difference).toFixed(digits)
  if (Number(amount) === 0) return `Same as ${year}`
  return `${amount} ${difference > 0 ? more : fewer} than ${year}`
}
