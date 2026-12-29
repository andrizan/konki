import type { AirTimes } from '@/lib/anilist/anime-extras'
import type { NextEpisode } from '@/lib/anilist/next-episodes'
import type { AnimeDetail } from '@/lib/anime-detail'
import { isPast, longAirTime } from '@/lib/date'
import { type ListEntry, withWatched } from '@/lib/list'

/** Longer titles are split into pages of 24, which fill whole rows of 6 and 12. */
const MAX_ON_ONE_PAGE = 26
const PAGE_LENGTH = 24

export type Schedule = {
  /** How long the title is, which AniList often knows before MyAnimeList. */
  episodes: number | null
  airTimes: AirTimes
  next: NextEpisode | null
}

/** Stands in when AniList does not have the title or does not answer. */
export const NO_SCHEDULE: Schedule = { episodes: null, airTimes: {}, next: null }

export type EpisodeCount = {
  /** Episodes that can be listed. */
  known: number
  /** Episodes that are out. Null while that is not known. */
  aired: number | null
}

type Title = Pick<AnimeDetail, 'episodes' | 'status'>

function countAired({ airTimes, next }: Schedule, status: Title['status'], known: number): number {
  if (next) return next.episode - 1
  const times = Object.entries(airTimes)
  if (times.length > 0)
    return Math.max(0, ...times.filter(([, time]) => isPast(time)).map(([episode]) => Number(episode)))
  return status === 'airing' ? known : 0
}

/** Pass null as the schedule until AniList answers. */
export function countEpisodes({ episodes, status }: Title, schedule: Schedule | null): EpisodeCount {
  const scheduled = [...Object.keys(schedule?.airTimes ?? {}).map(Number), schedule?.next?.episode ?? 0]
  const known = episodes ?? schedule?.episodes ?? Math.max(0, ...scheduled)
  if (status === 'finished') return { known, aired: known }
  if (!schedule) return { known, aired: status === 'upcoming' ? 0 : null }
  return { known, aired: Math.min(known, countAired(schedule, status, known)) }
}

export function describeEpisodes(
  { status, format }: Pick<AnimeDetail, 'status' | 'format'>,
  { known, aired }: EpisodeCount,
  next: NextEpisode | null,
): string {
  if (next) {
    const time = longAirTime(next.airsAt, 'device')
    return next.episode === 1 ? `Starts ${time}` : `Episode ${next.episode} airs ${time}`
  }
  if (aired === null) return 'Episodes'
  if (aired === 0) return 'Not out yet'
  if (known === 1) return `The ${format === 'Movie' ? 'movie' : 'episode'} is out`
  return status === 'finished' ? `All ${known} episodes have aired` : `${aired} episodes have aired`
}

const pageLength = (known: number) => (known > MAX_ON_ONE_PAGE ? PAGE_LENGTH : MAX_ON_ONE_PAGE)

export const pageCount = (known: number) => Math.max(1, Math.ceil(known / pageLength(known)))

/** Episode numbers on one page. The first page is 0. */
export function episodePage(known: number, page: number): number[] {
  const first = page * pageLength(known) + 1
  return Array.from({ length: Math.max(0, Math.min(pageLength(known), known - first + 1)) }, (_, i) => first + i)
}

export const pageOfEpisode = (episode: number, known: number) =>
  Math.floor((Math.max(1, Math.min(episode, known)) - 1) / pageLength(known))

/** Marks an episode and all earlier ones as watched. The last watched one is taken back when it is marked again. */
export function markEpisode(entry: ListEntry, episode: number, today: string): { after: ListEntry; notice: string } {
  const after = withWatched(entry, entry.watched === episode ? episode - 1 : episode, today)
  if (after.status === 'completed' && entry.status !== 'completed') {
    return { after, notice: 'Finished, moved to Completed' }
  }
  const progress = after.watched > 0 ? `episode ${after.watched}` : 'no episodes watched'
  if (entry.status === 'completed' && after.watched < entry.watched) {
    return { after: { ...after, status: 'watching' }, notice: `Moved to Watching, ${progress}` }
  }
  return { after, notice: `Saved, ${progress}` }
}
