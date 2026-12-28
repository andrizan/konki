import type { Airing } from '@/lib/anilist/airing'
import { addDays, dayKey, daysBetween, isDay, mondayOf, type Zone } from '@/lib/date'

export type Day = { key: string; airings: Airing[] }

/** Seven days from Monday, each with the shows that air on that date in the given zone. */
export function groupByDay(airings: Airing[], monday: string, zone: Zone): Day[] {
  const byDay = Map.groupBy(airings, ({ airsAt }) => dayKey(airsAt, zone))
  return Array.from({ length: 7 }, (_, index) => {
    const key = addDays(monday, index)
    return { key, airings: byDay.get(key) ?? [] }
  })
}

const MAX_DAYS_AWAY = 366

/** The Monday from `?week=`, or null for the current week. Weeks more than a year away count as the current week. */
export function readWeek(value: string | null, currentDay: string): string | null {
  if (!value || !isDay(value) || Math.abs(daysBetween(currentDay, value)) > MAX_DAYS_AWAY) return null
  return mondayOf(value)
}

export function episodeLabel({ firstEpisode, lastEpisode, totalEpisodes }: Airing): string {
  const range = firstEpisode === lastEpisode ? `Ep ${firstEpisode}` : `Ep ${firstEpisode} to ${lastEpisode}`
  return totalEpisodes ? `${range} of ${totalEpisodes}` : range
}
