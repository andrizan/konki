import { formatPartialDate, type PartialDate } from '@/lib/date'
import type { SeasonRef } from '@/lib/season'

import { anilist, pages } from './client'
import { type Cover, COVER_FIELDS, type CoverImage, toCover } from './cover'
import { enumLabel } from './labels'

export type Anime = {
  id: number
  malId: number | null
  title: string
  nativeTitle: string | null
  cover: Cover
  genres: string[]
  format: string | null
  source: string | null
  release: string
  episodes: number | null
  minutes: number | null
  studios: string[]
  members: number
  status: string | null
}

export type SeasonMedia = {
  id: number
  idMal: number | null
  title: { romaji: string; native: string | null }
  coverImage: CoverImage
  genres: string[]
  format: string | null
  source: string | null
  startDate: PartialDate
  episodes: number | null
  duration: number | null
  studios: { nodes: { name: string }[] }
  popularity: number
  status: string | null
}

// Five pages (250 titles) covers a full season with room to spare.
const QUERY = `query ($season: MediaSeason, $year: Int) {
  ${pages(5, 'media(season: $season, seasonYear: $year, type: ANIME, isAdult: false, sort: POPULARITY_DESC) { ...anime }')}
}
fragment anime on Media {
  id
  idMal
  title { romaji native }
  ${COVER_FIELDS}
  genres
  format
  source
  startDate { year month day }
  episodes
  duration
  studios(isMain: true) { nodes { name } }
  popularity
  status
}`

export const toAnime = (media: SeasonMedia): Anime => ({
  id: media.id,
  malId: media.idMal,
  title: media.title.romaji,
  nativeTitle: media.title.native === media.title.romaji ? null : media.title.native,
  cover: toCover(media.coverImage),
  genres: media.genres.slice(0, 3),
  format: enumLabel(media.format),
  source: enumLabel(media.source),
  release: formatPartialDate(media.startDate),
  episodes: media.episodes,
  minutes: media.duration,
  studios: media.studios.nodes.map(({ name }) => name),
  members: media.popularity,
  status: enumLabel(media.status),
})

/** Every anime of a season, most popular first. */
export async function fetchSeasonAnime({ year, season }: SeasonRef, signal?: AbortSignal): Promise<Anime[]> {
  const data = await anilist<Record<string, { media: SeasonMedia[] }>>(
    QUERY,
    { season: season.toUpperCase(), year },
    signal,
  )
  return Object.values(data).flatMap(({ media }) => media.map(toAnime))
}
