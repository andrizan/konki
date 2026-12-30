import type { Anime } from './anime'

export const LIST_STATUSES = [
  { id: 'watching', name: 'Watching' },
  { id: 'plan_to_watch', name: 'Plan to watch' },
  { id: 'completed', name: 'Completed' },
  { id: 'on_hold', name: 'On hold' },
  { id: 'dropped', name: 'Dropped' },
] as const

/** The scores MyAnimeList accepts, best first. */
export const SCORES = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

export type ListStatus = (typeof LIST_STATUSES)[number]['id']

export const statusName = (status: ListStatus) => LIST_STATUSES.find(({ id }) => id === status)?.name ?? status

/** What the list needs to know about a title. */
export type ListTitle = Pick<
  Anime,
  'title' | 'nativeTitle' | 'cover' | 'genres' | 'studios' | 'format' | 'episodes' | 'minutes'
>

/** One title on a MyAnimeList list, with what the person set on it. */
export type ListEntry = ListTitle & {
  malId: number
  status: ListStatus
  /** 1 to 10, or 0 for no score. */
  score: number
  watched: number
  /** "2026-10-02". MyAnimeList also accepts only a year, or a year and a month. */
  finishedOn: string | null
}

/** Fields of the MyAnimeList update request, under the names MyAnimeList uses. */
export type ListUpdate = {
  status?: ListStatus
  score?: number
  num_watched_episodes?: number
  is_rewatching?: boolean
  start_date?: string
  finish_date?: string
  priority?: number
  num_times_rewatched?: number
  rewatch_value?: number
  tags?: string
  comments?: string
}

/** The entry of a title that was just added. */
export const toPlanned = (malId: number, anime: ListTitle): ListEntry => ({
  malId,
  title: anime.title,
  nativeTitle: anime.nativeTitle,
  cover: anime.cover,
  genres: anime.genres,
  studios: anime.studios,
  format: anime.format,
  episodes: anime.episodes,
  minutes: anime.minutes,
  status: 'plan_to_watch',
  score: 0,
  watched: 0,
  finishedOn: null,
})

/** Shows the person still cares about. A dropped title does not belong in "My list only". */
export const isFollowed = (entry: ListEntry | undefined): entry is ListEntry =>
  entry !== undefined && entry.status !== 'dropped'

/** Completed means every episode was watched, so the episodes can only change after the status does. */
export const hasLockedEpisodes = (entry: ListEntry) => entry.status === 'completed'

/** Watching the last episode completes a title, and the first one starts it. */
export function withWatched<Entry extends ListEntry>(entry: Entry, watched: number, today: string): Entry {
  if (hasLockedEpisodes(entry)) return entry
  if (entry.episodes !== null && watched >= entry.episodes) {
    return { ...entry, watched: entry.episodes, status: 'completed', finishedOn: entry.finishedOn ?? today }
  }
  const status = entry.status === 'plan_to_watch' && watched > 0 ? 'watching' : entry.status
  return { ...entry, watched: Math.max(0, watched), status }
}

/** Completing a title fills in its episodes. The finish date stays unknown, because it may be long ago. */
export const withStatus = <Entry extends ListEntry>(entry: Entry, status: ListStatus): Entry => ({
  ...entry,
  status,
  watched: status === 'completed' ? (entry.episodes ?? entry.watched) : entry.watched,
})

/** Only what changed is sent, so fields Konki does not show stay as they are. */
export function toUpdate(before: ListEntry | null, after: ListEntry): ListUpdate {
  const update: ListUpdate = {}
  if (before?.status !== after.status) update.status = after.status
  if ((before?.score ?? 0) !== after.score) update.score = after.score
  if ((before?.watched ?? 0) !== after.watched) update.num_watched_episodes = after.watched
  if ((before?.finishedOn ?? null) !== after.finishedOn) update.finish_date = after.finishedOn ?? ''
  return update
}
