import type { D1Database } from '@cloudflare/workers-types'

import type { SeasonRef } from '@/lib/season'
import { fetchSeason } from '@/lib/server/mal/season-anime'

import { matchTitles } from './match-titles'
import { fetchListings } from './season-page'
import { saveSeason } from './store'

/** Copies the official broadcasters of one season from DB Tontonan. When a site fails, the saved data stays. */
export async function refreshBroadcasters(db: D1Database, season: SeasonRef) {
  const listings = await fetchListings(season)
  // Recent titles all have an id. Only older seasons need the list of MyAnimeList.
  const anime = listings.some(({ malId }) => malId === null) ? await fetchSeason(season) : []
  await saveSeason(db, season, matchTitles(listings, anime))
}
