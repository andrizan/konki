import type { ListEntry, ListStatus, ListUpdate } from '@/lib/list'

import { type MalTitle, toTitle } from './to-anime'

export type MalListStatus = {
  status?: ListStatus
  score: number
  num_episodes_watched: number
  is_rewatching: boolean
  start_date?: string
  finish_date?: string
  priority?: number
  num_times_rewatched?: number
  rewatch_value?: number
  tags?: string[]
  comments?: string
}

export type MalListItem = { node: MalTitle; list_status: MalListStatus }

export const toEntry = ({ node, list_status }: MalListItem): ListEntry => ({
  ...toTitle(node),
  // MyAnimeList leaves the status out for some titles that are being rewatched.
  status: list_status.status ?? 'watching',
  score: list_status.score,
  watched: list_status.num_episodes_watched,
  finishedOn: list_status.finish_date ?? null,
})

/** Everything MyAnimeList deletes together with an entry, in the shape that puts it back. */
export function toRestore({ num_episodes_watched, tags, ...status }: MalListStatus): ListUpdate {
  return {
    ...(status.status && { status: status.status }),
    score: status.score,
    num_watched_episodes: num_episodes_watched,
    is_rewatching: status.is_rewatching,
    ...(status.start_date && { start_date: status.start_date }),
    ...(status.finish_date && { finish_date: status.finish_date }),
    ...(status.priority && { priority: status.priority }),
    ...(status.num_times_rewatched && { num_times_rewatched: status.num_times_rewatched }),
    ...(status.rewatch_value && { rewatch_value: status.rewatch_value }),
    ...(tags?.length && { tags: tags.join(',') }),
    ...(status.comments && { comments: status.comments }),
  }
}
