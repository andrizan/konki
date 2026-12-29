import type { Broadcaster } from '@/lib/broadcaster'
import { type SeasonRef, seasonInfo } from '@/lib/season'

const SITE = 'https://db.silveryasha.id'
const TIMEOUT_MS = 20_000

/** One title of the page. The id is null when the page does not show which MyAnimeList title it is. */
export type Listing = { title: string; malId: number | null; broadcasters: Broadcaster[] }

type Page = {
  props: {
    groups?: {
      items: {
        title: string
        /** Most posters are named after the MyAnimeList id, for example "/posters/61987.webp". */
        image: string | null
        projects: { label: string; url: string | null; official: boolean }[]
      }[]
    }[]
  }
}

const isWebAddress = (url: string | null) => /^https?:\/\//.test(url ?? '')

/** Reads the data that the page carries for its own scripts. Titles without an official broadcaster are left out. */
export function parseSeasonPage(html: string): Listing[] {
  const start = html.indexOf('{"component"')
  const page: Page | null = start === -1 ? null : JSON.parse(html.slice(start, html.indexOf('</script>', start)))
  const groups = page?.props.groups
  if (!groups) throw new Error('DB Tontonan sent no season data')

  return groups
    .flatMap(({ items }) => items)
    .map(({ title, image, projects }) => ({
      title,
      malId: Number(/\/posters\/(\d+)\.webp$/.exec(image ?? '')?.[1]) || null,
      // The site also lists unofficial releases. Those must never show up here.
      broadcasters: projects
        .filter(({ official }) => official)
        .map(({ label, url }) => ({ name: label, url: isWebAddress(url) ? url : null })),
    }))
    .filter(({ broadcasters }) => broadcasters.length > 0)
}

export async function fetchListings({ year, season }: SeasonRef): Promise<Listing[]> {
  const response = await fetch(`${SITE}/anime/season/${year}/${seasonInfo(season).name}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`DB Tontonan responded with ${response.status}`)
  return parseSeasonPage(await response.text())
}
