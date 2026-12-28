import type { AstroGlobal } from 'astro'

import { fetchSeasonAnime } from '@/lib/anilist/season-anime'
import type { SeasonRef } from '@/lib/season'
import { loadPageData } from '@/lib/server/page-data'

export const loadSeason = (astro: Pick<AstroGlobal, 'cache' | 'response'>, season: SeasonRef) =>
  loadPageData(astro, {
    key: `season/${season.year}/${season.season}`,
    load: () => fetchSeasonAnime(season),
    maxAge: 3600,
    swr: 86_400,
  })
