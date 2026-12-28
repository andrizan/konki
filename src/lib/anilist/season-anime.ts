import type { Anime } from '@/lib/anime'
import { formatPartialDate, type PartialDate, partialDateOrder } from '@/lib/date'
import { enumLabel } from '@/lib/labels'
import type { SeasonRef } from '@/lib/season'

import { anilist, PAGE_SIZE, pages } from './client'
import { COVER_FIELDS, type CoverImage, toCover } from './cover'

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
  anilistId: media.id,
  title: media.title.romaji,
  nativeTitle: media.title.native === media.title.romaji ? null : media.title.native,
  cover: toCover(media.coverImage),
  genres: media.genres.slice(0, 3),
  format: enumLabel(media.format),
  source: enumLabel(media.source),
  release: formatPartialDate(media.startDate),
  releaseOrder: partialDateOrder(media.startDate),
  episodes: media.episodes,
  minutes: media.duration,
  studios: media.studios.nodes.map(({ name }) => name),
  members: media.popularity,
  status: enumLabel(media.status),
})

/** Every anime of a season, most popular first. The browser uses it when the server has no MyAnimeList data. */
export async function fetchSeasonAnime({ year, season }: SeasonRef, signal?: AbortSignal): Promise<Anime[]> {
  const data = await anilist<Record<string, { media: SeasonMedia[] }>>(
    QUERY,
    { season: season.toUpperCase(), year },
    signal,
  )
  return Object.values(data).flatMap(({ media }) => media.map(toAnime))
}

/** Finds the AniList ids of MyAnimeList titles, keyed by MyAnimeList id. */
export async function fetchAnilistIds(malIds: number[], signal?: AbortSignal): Promise<Map<number, number>> {
  const query = `query ($malIds: [Int]) {
    ${pages(Math.ceil(malIds.length / PAGE_SIZE), 'media(idMal_in: $malIds, type: ANIME) { id idMal }')}
  }`
  const data = await anilist<Record<string, { media: { id: number; idMal: number }[] }>>(query, { malIds }, signal)
  return new Map(Object.values(data).flatMap(({ media }) => media.map(({ id, idMal }) => [idMal, id])))
}
