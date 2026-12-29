import type { AstroGlobal } from 'astro'
import { env } from 'cloudflare:workers'

import type { Broadcaster } from '@/lib/broadcaster'
import { findBroadcasters } from '@/lib/server/broadcasters/store'
import { fetchDetail } from '@/lib/server/mal/detail'
import { loadPageData } from '@/lib/server/page-data'

/** Null when the server could not reach MyAnimeList. */
export const loadAnime = (astro: Pick<AstroGlobal, 'cache' | 'response'>, id: number) =>
  loadPageData(astro, {
    key: `anime/${id}`,
    load: () => fetchDetail(id),
    maxAge: 3600,
    swr: 86_400,
  })

/** Official broadcasters in Indonesia. The page also works without them, so a failing database gives an empty list. */
export async function loadBroadcasters(id: number): Promise<Broadcaster[]> {
  try {
    return await findBroadcasters(env.DB, id)
  } catch (error) {
    console.error(`Could not load the broadcasters of ${id}`, error)
    return []
  }
}
