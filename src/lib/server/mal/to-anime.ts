import type { Anime } from '@/lib/anime'
import { formatPartialDate, parsePartialDate, partialDateOrder } from '@/lib/date'
import { enumLabel } from '@/lib/labels'
import { isSameSeason, type SeasonRef } from '@/lib/season'

/** Fields that season lists and personal lists both ask for. */
export type MalTitle = {
  id: number
  title: string
  main_picture?: { medium: string; large: string }
  alternative_titles?: { en?: string; ja?: string; synonyms?: string[] }
  genres?: { name: string }[]
  num_episodes: number
  average_episode_duration?: number
  studios?: { name: string }[]
}

export type MalAnime = MalTitle & {
  start_date?: string
  start_season?: SeasonRef
  media_type: string
  status: string
  source?: string
  rating?: string
  num_list_users: number
}

/** The optional fields above. MyAnimeList only sends what is asked for. */
export const FIELDS =
  'alternative_titles,start_date,start_season,genres,media_type,status,num_episodes,average_episode_duration,source,rating,studios,num_list_users'

// Music videos, commercials, and promotional videos would bury the shows.
export const SKIPPED_TYPES = new Set(['music', 'cm', 'pv'])

export const isAdult = ({ rating }: { rating?: string }) => rating === 'rx'

// Every medium picture is 225 pixels wide. Large ones are 600 pixels high, which makes most of them 425 wide.
const toCover = (picture: MalAnime['main_picture']) =>
  picture
    ? { src: picture.medium, srcSet: `${picture.medium} 225w, ${picture.large} 425w`, color: null }
    : { color: null }

export function toTitle(anime: MalTitle) {
  const native = anime.alternative_titles?.ja
  return {
    malId: anime.id,
    title: anime.title,
    nativeTitle: native && native !== anime.title ? native : null,
    cover: toCover(anime.main_picture),
    genres: (anime.genres ?? []).map(({ name }) => name),
    // MyAnimeList sends 0 when the number is not known yet.
    episodes: anime.num_episodes || null,
    minutes: Math.round((anime.average_episode_duration ?? 0) / 60) || null,
    studios: (anime.studios ?? []).map(({ name }) => name),
  }
}

function toAnime(anime: MalAnime): Anime {
  const startDate = parsePartialDate(anime.start_date)
  return {
    ...toTitle(anime),
    id: anime.id,
    anilistId: null,
    format: enumLabel(anime.media_type),
    source: enumLabel(anime.source),
    release: formatPartialDate(startDate),
    releaseOrder: partialDateOrder(startDate),
    members: anime.num_list_users,
    status: enumLabel(anime.status),
  }
}

/** MyAnimeList also returns shows that are still running from earlier seasons. This keeps the ones that start here. */
export const toSeasonList = (anime: MalAnime[], season: SeasonRef): Anime[] =>
  anime
    .filter(
      (item) =>
        item.start_season &&
        isSameSeason(item.start_season, season) &&
        !SKIPPED_TYPES.has(item.media_type) &&
        !isAdult(item),
    )
    .map(toAnime)
