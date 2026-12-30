import type { ListEntry, ListUpdate } from '@/lib/list'

import { mal } from './client'
import { type MalListItem, type MalListStatus, toEntry, toRestore } from './to-entry'

const LIST_FIELDS =
  'list_status{start_date,finish_date},alternative_titles,media_type,num_episodes,average_episode_duration,genres,studios'
const RESTORE_FIELDS = 'my_list_status{start_date,finish_date,priority,num_times_rewatched,rewatch_value,tags,comments}'

const PAGE_SIZE = 1000
const MAX_PAGES = 20

/** The whole list, last changed first. */
export async function fetchList(token: string): Promise<ListEntry[]> {
  const entries: ListEntry[] = []
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = {
      fields: LIST_FIELDS,
      sort: 'list_updated_at',
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
      // Without this, MyAnimeList silently drops titles from the person's own list.
      nsfw: 'true',
    }
    // Each page tells whether there is a next one, so they cannot load at the same time.
    const response = await mal('/users/@me/animelist', { token, params })
    const { data, paging }: { data: MalListItem[]; paging: { next?: string } } = await response.json()
    entries.push(...data.map(toEntry))
    if (!paging.next) break
  }
  return entries
}

export async function fetchUserName(token: string): Promise<string> {
  const response = await mal('/users/@me', { token })
  const { name }: { name: string } = await response.json()
  return name
}

export async function updateEntry(token: string, id: number, update: ListUpdate): Promise<void> {
  const form = new URLSearchParams(Object.entries(update).map(([name, value]) => [name, String(value)]))
  await mal(`/anime/${id}/my_list_status`, { method: 'PATCH', token, form })
}

/** Returns what Undo needs, because MyAnimeList forgets notes, tags, and dates of a removed title. */
export async function removeEntry(token: string, id: number): Promise<ListUpdate> {
  const response = await mal(`/anime/${id}`, { token, params: { fields: RESTORE_FIELDS, nsfw: 'true' } })
  const { my_list_status }: { my_list_status?: MalListStatus } = await response.json()
  if (!my_list_status) return {}
  await mal(`/anime/${id}/my_list_status`, { method: 'DELETE', token })
  return toRestore(my_list_status)
}
