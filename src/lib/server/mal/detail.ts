import type { AnimeDetail } from '@/lib/anime-detail'

import { mal, MalError } from './client'
import { isAdult } from './to-anime'
import { DETAIL_FIELDS, type MalDetail, toDetail } from './to-detail'

/** One title by its MyAnimeList id, or the reason why there is no page for it. */
export async function fetchDetail(id: number): Promise<AnimeDetail | 'missing' | 'adult'> {
  try {
    const response = await mal(`/anime/${id}`, { params: { fields: DETAIL_FIELDS } })
    const anime: MalDetail = await response.json()
    return isAdult(anime) ? 'adult' : toDetail(anime)
  } catch (error) {
    if (error instanceof MalError && error.status === 404) return 'missing'
    throw error
  }
}
