import { currentSeason, isSameSeason, type SeasonRef, SEASONS, seasonYears } from '@/lib/season'

const MINUTE_MS = 60_000
const DAY_MS = 86_400_000

/**
 * Each scheduled run refreshes one season, so one failure does not stop the others. The minute picks the current, next,
 * or previous season. Any later minute takes an older one, a different one every day until all had their turn.
 */
export function seasonToRefresh(scheduledTime: number): SeasonRef {
  const seasons = seasonYears()
    .toReversed()
    .flatMap((year) => SEASONS.map(({ id }) => ({ year, season: id })))
  const now = currentSeason()
  const current = seasons.findIndex((season) => isSameSeason(season, now))
  const recent = [seasons[current], seasons[current + 1], seasons[current - 1]]
  const older = seasons.slice(0, current - 1)

  const minute = Math.floor(scheduledTime / MINUTE_MS) % 60
  return recent[minute] ?? older[Math.floor(scheduledTime / DAY_MS) % older.length] ?? now
}
