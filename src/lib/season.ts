import { currentMonth, currentYear } from '@/lib/date'

export const SEASONS = [
  { id: 'winter', name: 'Winter', kanji: '冬', months: 'Jan to Mar' },
  { id: 'spring', name: 'Spring', kanji: '春', months: 'Apr to Jun' },
  { id: 'summer', name: 'Summer', kanji: '夏', months: 'Jul to Sep' },
  { id: 'fall', name: 'Fall', kanji: '秋', months: 'Oct to Dec' },
] as const

export type SeasonInfo = (typeof SEASONS)[number]
export type SeasonId = SeasonInfo['id']
export type SeasonRef = { year: number; season: SeasonId }

export const FIRST_YEAR = 1970

/** December belongs to fall of the same year, matching how MyAnimeList and AniList split seasons. */
export function seasonOfMonth(month: number): SeasonId {
  const season = SEASONS[Math.floor(month / 3)]
  if (!season) throw new RangeError(`Month must be 0 to 11, got ${month}`)
  return season.id
}

export const currentSeason = (): SeasonRef => ({ year: currentYear(), season: seasonOfMonth(currentMonth()) })

export function nextSeason({ year, season }: SeasonRef): SeasonRef {
  const next = SEASONS[SEASONS.findIndex(({ id }) => id === season) + 1]
  return next ? { year, season: next.id } : { year: year + 1, season: 'winter' }
}

/** Selectable years, newest first. */
export const seasonYears = () => {
  const last = nextSeason(currentSeason()).year
  return Array.from({ length: last - FIRST_YEAR + 1 }, (_, index) => last - index)
}

export function seasonInfo(season: SeasonId): SeasonInfo {
  const info = SEASONS.find(({ id }) => id === season)
  if (!info) throw new RangeError(`Unknown season: ${season}`)
  return info
}

export const seasonPath = ({ year, season }: SeasonRef) => `/season/${year}/${season}`

export const seasonLabel = ({ year, season }: SeasonRef) => `${seasonInfo(season).name} ${year}`

export const isSameSeason = (a: SeasonRef, b: SeasonRef) => a.year === b.year && a.season === b.season

/** Reads a season from URL parts. Returns null when it is unknown or out of range. */
export function parseSeason(year: string | null | undefined, season: string | null | undefined): SeasonRef | null {
  const info = SEASONS.find(({ id }) => id === season)
  const parsed = /^\d{4}$/.test(year ?? '') ? Number(year) : Number.NaN
  if (!info || !seasonYears().includes(parsed)) return null
  return { year: parsed, season: info.id }
}
