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

/** The page of a title on this site. */
export const animePath = (malId: number) => `/anime/${malId}`

/** Reads an id from the address. Only the plain form counts, so every title has exactly one address. */
export const parseAnimeId = (value: string | undefined) => (/^[1-9]\d{0,6}$/.test(value ?? '') ? Number(value) : null)

export const malUrl = (id: number) => `https://myanimelist.net/anime/${id}`

export const malStudioUrl = (id: number) => `https://myanimelist.net/anime/producer/${id}`

export const malCastUrl = (id: number) => `${malUrl(id)}/_/characters`

export const malStaffUrl = (id: number) => `${malCastUrl(id)}#staff`

/**
 * Only AniList tells who worked on a title, and it does not know their MyAnimeList ids. This search opens the profile
 * right away when the name is unique. Otherwise it lists everyone with that name.
 */
export const malPersonUrl = (name: string) =>
  `https://myanimelist.net/people.php?${new URLSearchParams({ cat: 'person', q: name })}`

/** AniList does not know the MyAnimeList ids of characters either. The search lists the closest names first. */
export const malCharacterUrl = (name: string) =>
  `https://myanimelist.net/character.php?${new URLSearchParams({ cat: 'character', q: name })}`

export const anilistUrl = (id: number) => `https://anilist.co/anime/${id}`
