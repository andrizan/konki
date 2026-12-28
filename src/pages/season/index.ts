import type { APIRoute } from 'astro'

import { parseSeason, seasonPath } from '@/lib/season'

/** Target of the year form: /season?season=fall&year=2025 leads to /season/2025/fall. */
export const GET: APIRoute = ({ url, redirect }) => {
  const season = parseSeason(url.searchParams.get('year'), url.searchParams.get('season'))
  return redirect(season ? seasonPath(season) : '/', 302)
}
