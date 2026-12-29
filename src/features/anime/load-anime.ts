import type { AstroGlobal } from 'astro'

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
