import type { Anime } from '@/lib/anime'
import { readPage } from '@/lib/paginate'

export const PAGE_SIZES = [10, 15, 25] as const
export const DEFAULT_PAGE_SIZE = 15
export type View = 'list' | 'posters'

/** `value` is what the URL holds. */
export const SORTS = [
  { value: 'members', label: 'Most members', column: 'Members', descending: true },
  { value: 'members-asc', label: 'Fewest members', column: 'Members', descending: false },
  { value: 'name', label: 'Name, A to Z', column: 'Title', descending: false },
  { value: 'name-desc', label: 'Name, Z to A', column: 'Title', descending: true },
  { value: 'release', label: 'Release, earliest first', column: 'Release', descending: false },
  { value: 'release-desc', label: 'Release, latest first', column: 'Release', descending: true },
] as const

export type Sort = (typeof SORTS)[number]['value']
export const DEFAULT_SORT: Sort = 'members'

export const sortInfo = (sort: Sort) => SORTS.find(({ value }) => value === sort) ?? SORTS[0]

export type Filters = {
  query: string
  format: string | null
  status: string | null
  genre: string | null
  studio: string | null
}

export const NO_FILTERS: Filters = { query: '', format: null, status: null, genre: null, studio: null }

const normalize = (text: string) =>
  text
    .normalize('NFKD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Every word of the search must appear in the title, genres, or studios, in any order. */
export function filterAnime(anime: Anime[], { query, format, status, genre, studio }: Filters): Anime[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  return anime.filter((item) => {
    if (format !== null && item.format !== format) return false
    if (status !== null && item.status !== status) return false
    if (genre !== null && !item.genres.includes(genre)) return false
    if (studio !== null && !item.studios.includes(studio)) return false
    if (words.length === 0) return true
    const text = normalize([item.title, item.nativeTitle ?? '', ...item.genres, ...item.studios].join(' '))
    return words.every((word) => text.includes(word))
  })
}

/** The choices of a filter: every value that occurs in the list. */
export const valuesOf = (anime: Anime[], field: 'format' | 'status'): string[] =>
  [...new Set(anime.map((item) => item[field]).filter((value) => value !== null))].toSorted()

/** Every genre or studio that occurs in the list. */
export const tagsOf = (anime: Anime[], field: 'genres' | 'studios') => new Set(anime.flatMap((item) => item[field]))

const SHOWN_GENRES = 3

/** Rows have room for a few genres. The one the list is filtered on is always among them. */
export const shownGenres = (genres: string[], picked: string | null) =>
  genres.filter((genre, index) => index < SHOWN_GENRES || genre === picked)

const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

// Quotes and brackets in front of a title must not decide where it goes.
const sortName = (title: string) => title.replace(/^[^\p{L}\p{N}]+/u, '')

/** Titles that compare as equal keep their order. A title without a release date is last in both directions. */
export function sortAnime(anime: Anime[], sort: Sort): Anime[] {
  const { column, descending } = sortInfo(sort)
  const direction = descending ? -1 : 1
  return anime.toSorted((a, b) => {
    if (column === 'Title') return direction * names.compare(sortName(a.title), sortName(b.title))
    if (column === 'Members') return direction * (a.members - b.members)
    if (a.releaseOrder === null || b.releaseOrder === null) {
      return Number(a.releaseOrder === null) - Number(b.releaseOrder === null)
    }
    return direction * (a.releaseOrder - b.releaseOrder)
  })
}

/** List state kept in the URL. Unknown values fall back to their defaults. */
export function readListParams(params: URLSearchParams) {
  const size = Number(params.get('size'))
  const view: View = params.get('view') === 'posters' ? 'posters' : 'list'
  const sort = params.get('sort')
  return {
    query: params.get('q') ?? '',
    // Which of these exist depends on the season, so they are checked against the list itself.
    format: params.get('format'),
    status: params.get('status'),
    genre: params.get('genre'),
    studio: params.get('studio'),
    sort: SORTS.find(({ value }) => value === sort)?.value ?? DEFAULT_SORT,
    view,
    size: PAGE_SIZES.find((option) => option === size) ?? DEFAULT_PAGE_SIZE,
    page: readPage(params),
  }
}
