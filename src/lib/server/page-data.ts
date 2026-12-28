import type { AstroGlobal } from 'astro'

// One cache per build, so a deploy never reads data that an older version saved in a different shape.
const CACHE_NAME = `konki-${import.meta.env.BUILD_ID}`
const DATA_MAX_AGE = 3600

/**
 * Keeps AniList results in the Workers Cache API. Whole pages are already cached per URL; this second layer lets every
 * `?page=`, `?q=`, and `?view=` variant of a page reuse one AniList request instead of spending the shared rate limit.
 */
async function cached<Data>(key: string, load: () => Promise<Data>): Promise<Data> {
  const cache = await caches.open(CACHE_NAME)
  const request = new Request(`https://cache.invalid/${key}`)
  const hit = await cache.match(request)
  if (hit) return hit.json()

  const data = await load()
  await cache.put(request, Response.json(data, { headers: { 'Cache-Control': `max-age=${DATA_MAX_AGE}` } }))
  return data
}

type PageDataOptions<Data> = {
  key: string
  load: () => Promise<Data>
  /** How long the rendered page stays fresh, and how long it may be served stale while it refreshes, in seconds. */
  maxAge: number
  swr: number
}

/**
 * Loads the data of a page and sets its caching. Returns null when AniList cannot be reached: the visitor's browser
 * then fetches the data itself, and the 503 tells search engines to come back instead of indexing an empty page.
 *
 * Call this from a file in src/pages. Child components run after the headers are sent, so it has no effect there.
 */
export async function loadPageData<Data>(
  astro: Pick<AstroGlobal, 'cache' | 'response'>,
  { key, load, maxAge, swr }: PageDataOptions<Data>,
): Promise<Data | null> {
  try {
    const data = await cached(key, load)
    astro.cache.set({ maxAge, swr })
    return data
  } catch (error) {
    console.error(`Could not load ${key}`, error)
    astro.cache.set(false)
    astro.response.status = 503
    return null
  }
}
