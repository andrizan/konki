import type { APIRoute } from 'astro'

import type { SeasonTitle } from '@/features/calendar/mal-ids'
import { loadSeason } from '@/features/season/load-season'
import { parseSeason } from '@/lib/season'

/** The names of a season's titles, for the calendar. See features/calendar/mal-ids. */
export const GET: APIRoute = async ({ params, cache }) => {
  const season = parseSeason(params['year'], params['season'])
  if (!season) return new Response(null, { status: 404 })

  const response = { status: 200, headers: new Headers() }
  const anime = await loadSeason({ cache, response }, season)
  const titles = (anime ?? []).map(({ id, title, nativeTitle }): SeasonTitle => ({ malId: id, title, nativeTitle }))
  return Response.json(titles, response)
}
