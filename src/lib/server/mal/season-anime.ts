import type { Anime } from '@/lib/anime'
import type { SeasonRef } from '@/lib/season'

import { mal } from './client'
import { FIELDS, type MalAnime, toSeasonList } from './to-anime'

/** The list of a season as MyAnimeList sends it, most popular first. */
export async function fetchSeason(season: SeasonRef): Promise<MalAnime[]> {
  const response = await mal(`/anime/season/${season.year}/${season.season}`, {
    params: {
      sort: 'anime_num_list_users',
      // The highest limit the API accepts. The largest seasons have about 330 titles.
      limit: '500',
      fields: FIELDS,
      // Without this, MyAnimeList also hides well-known shows that are not adult titles. Those are filtered out later.
      nsfw: 'true',
    },
  })
  const { data }: { data: { node: MalAnime }[] } = await response.json()
  return data.map(({ node }) => node)
}

/** Every anime that starts in a season, most popular first. */
export const fetchSeasonAnime = async (season: SeasonRef): Promise<Anime[]> =>
  toSeasonList(await fetchSeason(season), season)
