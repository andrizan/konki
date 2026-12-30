import type { Cover } from '@/lib/anime'
import { addDays, type PartialDate, startOfDay } from '@/lib/date'
import { type SeasonRef, seasonOfMonth } from '@/lib/season'

import { anilist, pages } from './client'
import { COVER_FIELDS, type CoverImage, toCover } from './cover'

export type Airing = {
  anilistId: number
  malId: number | null
  title: string
  nativeTitle: string | null
  /** The season it started in. */
  season: SeasonRef | null
  cover: Cover
  airsAt: number
  /** First and last episode released together. Equal when there is only one. */
  firstEpisode: number
  lastEpisode: number
  totalEpisodes: number | null
}

export type AiringSchedule = {
  airingAt: number
  episode: number
  media: {
    id: number
    idMal: number | null
    isAdult: boolean
    episodes: number | null
    title: { romaji: string; native: string | null }
    startDate: Pick<PartialDate, 'year' | 'month'>
    coverImage: CoverImage
  }
}

const HOUR = 3600

const QUERY = `query ($from: Int, $to: Int) {
  ${pages(5, 'airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) { ...airing }')}
}
fragment airing on AiringSchedule {
  airingAt
  episode
  media { id idMal isAdult episodes title { romaji native } startDate { year month } ${COVER_FIELDS} }
}`

/** MyAnimeList goes by the start date, while AniList counts most shows from December as winter. */
const seasonOf = ({ year, month }: AiringSchedule['media']['startDate']): SeasonRef | null =>
  year && month ? { year, season: seasonOfMonth(month - 1) } : null

/** Merges episodes released at the same moment, such as a full season dropped on a streaming service. */
export function toAirings(schedules: AiringSchedule[]): Airing[] {
  const airings = new Map<string, Airing>()
  for (const { airingAt, episode, media } of schedules) {
    if (media.isAdult) continue
    const key = `${media.id}-${airingAt}`
    const known = airings.get(key)
    if (known) {
      known.firstEpisode = Math.min(known.firstEpisode, episode)
      known.lastEpisode = Math.max(known.lastEpisode, episode)
      continue
    }
    airings.set(key, {
      anilistId: media.id,
      malId: media.idMal,
      title: media.title.romaji,
      nativeTitle: media.title.native,
      season: seasonOf(media.startDate),
      cover: toCover(media.coverImage),
      airsAt: airingAt,
      firstEpisode: episode,
      lastEpisode: episode,
      totalEpisodes: media.episodes,
    })
  }
  return [...airings.values()]
}

/**
 * One week of air times. The range is widened (UTC+14 to UTC-12) so a single cached result works for visitors in any
 * time zone.
 */
export async function fetchAiringWeek(monday: string, signal?: AbortSignal): Promise<Airing[]> {
  const from = startOfDay(monday) - 14 * HOUR - 1
  const to = startOfDay(addDays(monday, 7)) + 12 * HOUR
  const data = await anilist<Record<string, { airingSchedules: AiringSchedule[] }>>(QUERY, { from, to }, signal)
  return toAirings(Object.values(data).flatMap(({ airingSchedules }) => airingSchedules))
}
