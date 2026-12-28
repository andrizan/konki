import type { Anime } from '@/lib/anilist/season-anime'

export const PAGE_SIZES = [10, 15, 25] as const
export const DEFAULT_PAGE_SIZE = 15
export type View = 'list' | 'posters'

const normalize = (text: string) =>
  text
    .normalize('NFKD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Every word must appear in the title, genres, or studios, in any order. */
export function filterAnime(anime: Anime[], query: string): Anime[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return anime
  return anime.filter(({ title, nativeTitle, genres, studios }) => {
    const text = normalize([title, nativeTitle ?? '', ...genres, ...studios].join(' '))
    return words.every((word) => text.includes(word))
  })
}

export function paginate<Item>(items: Item[], page: number, size: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(Math.max(1, page), pageCount)
  return { items: items.slice((current - 1) * size, current * size), page: current, pageCount }
}

/** List state kept in the URL. Unknown values fall back to their defaults. */
export function readListParams(params: URLSearchParams) {
  const size = Number(params.get('size'))
  const page = Number(params.get('page'))
  const view: View = params.get('view') === 'posters' ? 'posters' : 'list'
  return {
    query: params.get('q') ?? '',
    view,
    size: PAGE_SIZES.find((option) => option === size) ?? DEFAULT_PAGE_SIZE,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}
