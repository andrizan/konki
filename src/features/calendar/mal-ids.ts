import type { Airing } from '@/lib/anilist/airing'
import { fetchAnilistIds } from '@/lib/anilist/season-anime'
import { seasonPath } from '@/lib/season'

type Names = { title: string; nativeTitle: string | null }

/** One title from `/api/season/[year]/[season]`. */
export type SeasonTitle = Names & { malId: number }

// Shorter names turn up inside other names by chance.
const MIN_PART_LENGTH = 4

/** The two sites write the same name with different widths, spaces, and punctuation. */
const namesOf = ({ title, nativeTitle }: Names) =>
  [title, nativeTitle ?? '']
    .map((name) =>
      name
        .normalize('NFKC')
        .toLowerCase()
        .replaceAll(/[^\p{L}\p{N}]/gu, ''),
    )
    .filter((name) => name !== '')

const contains = (long: string, short: string) => short.length >= MIN_PART_LENGTH && long.includes(short)

/**
 * The title with the same name. Without one, the title whose name contains the other name, because one site may add
 * "Season 4" or the name of the franchise. Null when more than one fits.
 */
export function findTitle(show: Names, titles: SeasonTitle[]): SeasonTitle | null {
  const names = namesOf(show)
  const pick = (fits: (a: string, b: string) => boolean) =>
    titles.filter((title) => namesOf(title).some((a) => names.some((b) => fits(a, b))))

  const same = pick((a, b) => a === b)
  const found = same.length > 0 ? same : pick((a, b) => contains(a, b) || contains(b, a))
  return found.length === 1 ? (found[0] ?? null) : null
}

/**
 * AniList often adds the MyAnimeList id of a title weeks late. This finds the missing ones by name, among the titles that
 * MyAnimeList has for the season. Returns MyAnimeList ids, keyed by AniList id.
 */
export async function fetchMissingMalIds(airings: Airing[], signal?: AbortSignal): Promise<Map<number, number>> {
  const missing = airings.flatMap(({ malId, season, ...show }) =>
    malId === null && season ? [{ ...show, path: seasonPath(season) }] : [],
  )
  const seasons = [...Map.groupBy(missing, ({ path }) => path)]
  const found = await Promise.all(
    seasons.map(async ([path, shows]) => {
      const response = await fetch(`/api${path}`, { signal: signal ?? null })
      if (!response.ok) return []
      const titles: SeasonTitle[] = await response.json()
      return shows.flatMap((show) => {
        const title = findTitle(show, titles)
        return title ? [[show.anilistId, title.malId] as const] : []
      })
    }),
  )
  const ids = new Map(found.flat())
  if (ids.size === 0) return ids

  // A title that AniList already linked is a different show with a similar name, such as the short spin-off of a series.
  const linked = await fetchAnilistIds([...new Set(ids.values())], signal)
  return new Map([...ids].filter(([, malId]) => !linked.has(malId)))
}
