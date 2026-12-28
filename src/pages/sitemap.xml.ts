import type { APIRoute } from 'astro'

import { SEASONS, seasonPath, seasonYears } from '@/lib/season'

export const GET: APIRoute = ({ site, cache }) => {
  const seasons = seasonYears().flatMap((year) => SEASONS.map(({ id }) => seasonPath({ year, season: id })))
  const urls = ['/', '/calendar', '/privacy', ...seasons].map(
    (path) => `<url><loc>${new URL(path, site).href}</loc></url>`,
  )
  cache.set({ maxAge: 86_400 })
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  )
}
