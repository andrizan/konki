import type { AnimeDetail, RelatedAnime, Video } from '@/lib/anime-detail'
import { dayKey, formatDateRange, formatDay, formatPartialDate, parsePartialDate } from '@/lib/date'
import { enumLabel } from '@/lib/labels'
import { seasonLabel, type SeasonRef } from '@/lib/season'

import { FIELDS, isAdult, type MalAnime, type MalTitle, SKIPPED_TYPES, toTitle } from './to-anime'

type MalRelated = {
  node: MalTitle & { media_type: string; start_season?: SeasonRef; rating?: string }
  relation_type: string
  relation_type_formatted: string
}

export type MalDetail = Omit<MalAnime, 'studios'> & {
  studios?: { id: number; name: string }[]
  end_date?: string
  synopsis?: string
  mean?: number
  rank?: number
  num_scoring_users?: number
  pictures?: { medium: string; large: string }[]
  /** Not in the API documentation, so it may go away. Dates are in milliseconds. */
  videos?: { title: string; url: string; created_at: number }[]
  related_anime?: MalRelated[]
}

export const DETAIL_FIELDS = `${FIELDS},end_date,synopsis,mean,rank,num_scoring_users,pictures,videos,related_anime{${FIELDS}}`

const RATINGS: Record<string, string> = {
  g: 'G',
  pg: 'PG',
  pg_13: 'PG-13',
  r: 'R (17+)',
  'r+': 'R+ (mild nudity)',
}

const STATUSES: Record<string, AnimeDetail['status']> = { finished_airing: 'finished', currently_airing: 'airing' }

/** The main story comes first. Relations that are not listed here come last. */
const RELATIONS = [
  'prequel',
  'sequel',
  'parent_story',
  'full_story',
  'alternative_version',
  'alternative_setting',
  'side_story',
  'spin_off',
  'summary',
  'character',
  'other',
]

const YOUTUBE_ID = /(?:youtu\.be\/|[?&]v=|\/embed\/)([\w-]{11})(?![\w-])/

/** The last lines of a synopsis, such as "(Source: Crunchyroll)" or "[Written by MAL Rewrite]". */
const CREDIT = /^[([]((?:source|written by)\b.*)[)\]]$/i

function toAired(status: AnimeDetail['status'], from?: string, to?: string): string | null {
  const start = parsePartialDate(from)
  if (!start.year) return null
  if (status === 'finished') return formatDateRange(start, parsePartialDate(to))
  return `${status === 'airing' ? 'Since' : 'From'} ${formatPartialDate(start)}`
}

const toVideos = (videos: MalDetail['videos'] = []): Video[] =>
  videos.flatMap(({ title, url, created_at }) => {
    const youtubeId = YOUTUBE_ID.exec(url)?.[1]
    return youtubeId ? [{ title, youtubeId, date: formatDay(dayKey(created_at / 1000, 'utc'), 'D MMM YYYY') }] : []
  })

const rankOf = ({ relation_type }: MalRelated) => {
  const index = RELATIONS.indexOf(relation_type)
  return index === -1 ? RELATIONS.length : index
}

const toRelated = (related: MalRelated[] = []): RelatedAnime[] =>
  related
    .filter(({ node }) => !SKIPPED_TYPES.has(node.media_type) && !isAdult(node))
    .toSorted((a, b) => rankOf(a) - rankOf(b))
    .map(({ node, relation_type_formatted }) => ({
      ...toTitle(node),
      relation: relation_type_formatted,
      format: enumLabel(node.media_type),
      season: node.start_season ? seasonLabel(node.start_season) : null,
    }))

export function toDetail(anime: MalDetail): AnimeDetail {
  const english = anime.alternative_titles?.en
  const status = STATUSES[anime.status] ?? 'upcoming'
  const paragraphs = (anime.synopsis ?? '')
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .filter(Boolean)
  return {
    ...toTitle(anime),
    englishTitle: english && english !== anime.title ? english : null,
    season: anime.start_season ?? null,
    format: enumLabel(anime.media_type),
    source: enumLabel(anime.source),
    studioPages: (anime.studios ?? []).map(({ id, name }) => ({ id, name })),
    rating: RATINGS[anime.rating ?? ''] ?? null,
    status,
    aired: toAired(status, anime.start_date, anime.end_date),
    score: anime.mean ?? null,
    scores: anime.num_scoring_users ?? 0,
    rank: anime.rank ?? null,
    members: anime.num_list_users,
    synopsis: paragraphs.filter((text) => !CREDIT.test(text)),
    credit: paragraphs.map((text) => CREDIT.exec(text)?.[1]).find(Boolean) ?? null,
    videos: toVideos(anime.videos),
    pictures: (anime.pictures ?? []).map(({ medium, large }) => ({ medium, large })),
    related: toRelated(anime.related_anime),
  }
}
