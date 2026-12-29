import type { Anime } from './anime'
import type { ListTitle } from './list'
import type { SeasonRef } from './season'

export type Video = { title: string; youtubeId: string; date: string | null }

export type Picture = { medium: string; large: string }

export type RelatedAnime = ListTitle & {
  malId: number
  /** How it relates to the title of the page, for example "Sequel". */
  relation: string
  format: string | null
  season: string | null
}

/** Everything MyAnimeList knows about one title. */
export type AnimeDetail = ListTitle & {
  malId: number
  englishTitle: string | null
  season: SeasonRef | null
  format: Anime['format']
  source: Anime['source']
  /** The same studios as in `studios`, with the ids of their pages on MyAnimeList. */
  studioPages: { id: number; name: string }[]
  rating: string | null
  status: 'finished' | 'airing' | 'upcoming'
  /** For example "2 Oct to 18 Dec 2026". Null when there is no date yet. */
  aired: string | null
  score: number | null
  /** How many people gave a score. */
  scores: number
  rank: number | null
  members: number
  /** One string per paragraph. */
  synopsis: string[]
  /** Who wrote the synopsis. */
  credit: string | null
  /** Newest first. */
  videos: Video[]
  pictures: Picture[]
  related: RelatedAnime[]
}
