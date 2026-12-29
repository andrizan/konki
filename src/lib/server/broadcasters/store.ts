import type { D1Database } from '@cloudflare/workers-types'

import type { Broadcaster } from '@/lib/broadcaster'
import type { SeasonRef } from '@/lib/season'

export type TitleBroadcasters = { malId: number; broadcasters: Broadcaster[] }

/** The broadcasters of one title, those with a link first. */
export async function findBroadcasters(db: D1Database, malId: number): Promise<Broadcaster[]> {
  const { results } = await db
    .prepare('SELECT name, url FROM broadcasters WHERE mal_id = ? ORDER BY url IS NULL, name COLLATE NOCASE')
    .bind(malId)
    .all<Broadcaster>()
  return results.map(({ name, url }) => ({ name, url }))
}

/** Replaces everything that is known about a season. An empty list changes nothing: it is more likely a mistake. */
export async function saveSeason(db: D1Database, { year, season }: SeasonRef, titles: TitleBroadcasters[]) {
  const rows = titles.flatMap(({ malId, broadcasters }) => broadcasters.map((item) => ({ malId, ...item })))
  if (rows.length === 0) return
  const key = `${year}-${season}`
  // A batch is one transaction, so visitors never see a half filled season.
  await db.batch([
    db.prepare('DELETE FROM broadcasters WHERE season = ?').bind(key),
    // One JSON value instead of one value per column, because D1 allows 100 values per query.
    db
      .prepare(
        `INSERT OR REPLACE INTO broadcasters (mal_id, name, url, season)
        SELECT value ->> 'malId', value ->> 'name', value ->> 'url', ? FROM json_each(?)`,
      )
      .bind(key, JSON.stringify(rows)),
  ])
}
