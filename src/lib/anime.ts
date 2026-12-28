/** `srcSet` lists every size with its width, so the browser can pick a file. Titles without a picture have neither. */
export type Cover = { src?: string; srcSet?: string; color: string | null }

/** One title of a season. Data from MyAnimeList and from AniList both end up in this shape. */
export type Anime = {
  /** Id at the site the list came from, so it is unique within one list. */
  id: number
  malId: number | null
  anilistId: number | null
  title: string
  nativeTitle: string | null
  cover: Cover
  genres: string[]
  format: string | null
  source: string | null
  release: string
  /** The release date as a number to sort by, or null when it is not known. */
  releaseOrder: number | null
  episodes: number | null
  minutes: number | null
  studios: string[]
  members: number
  status: string | null
}

export const malUrl = (id: number | null) => (id ? `https://myanimelist.net/anime/${id}` : null)

export const anilistUrl = (id: number | null) => (id ? `https://anilist.co/anime/${id}` : null)
