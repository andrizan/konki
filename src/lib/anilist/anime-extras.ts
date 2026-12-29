import type { Cover } from '@/lib/anime'
import { enumLabel } from '@/lib/labels'

import { anilist, PAGE_SIZE } from './client'
import { COVER_FIELDS, type CoverImage, toCover } from './cover'
import type { NextEpisode } from './next-episodes'

type Person = { id: number; name: { full: string; native: string | null }; image: { medium: string } }

type Schedule = { episode: number; airingAt: number }

export type ExtrasMedia = {
  id: number
  episodes: number | null
  nextAiringEpisode: Schedule | null
  airingSchedule: { pageInfo?: { hasNextPage: boolean }; nodes: Schedule[] }
  trailer: { id: string; site: string } | null
  externalLinks: { site: string; url: string; type: string; isDisabled: boolean | null }[]
  characters: {
    pageInfo: { hasNextPage: boolean }
    edges: { role: string; node: Person; voiceActors: Person[] }[]
  }
  staff: { edges: { role: string; node: { id: number; name: { full: string } } }[] }
  recommendations: {
    nodes: {
      rating: number
      mediaRecommendation: {
        idMal: number | null
        type: string
        isAdult: boolean
        title: { romaji: string }
        format: string | null
        startDate: { year: number | null }
        coverImage: CoverImage
      } | null
    }[]
  }
}

/** Unix seconds by episode number. */
export type AirTimes = Record<number, number>

export type CastMember = {
  id: number
  name: string
  image: string
  role: string | null
  voice: { name: string; nativeName: string | null; image: string } | null
}

export type StaffRole = { role: string; people: { id: number; name: string }[] }

export type Recommendation = { malId: number; title: string; cover: Cover; info: string }

/** What only AniList knows about a title. */
export type AnimeExtras = {
  anilistId: number
  episodes: number | null
  next: NextEpisode | null
  /** Empty when `hasMoreAirTimes` is set: the first 25 episodes say nothing about where a long show is now. */
  airTimes: AirTimes
  hasMoreAirTimes: boolean
  /** YouTube id. */
  trailer: string | null
  streaming: { name: string; url: string }[]
  cast: CastMember[]
  hasMoreCast: boolean
  staff: StaffRole[]
  recommendations: Recommendation[]
}

const RECOMMENDATIONS = 6

/** The roles worth showing, in the order of the credits, with the names AniList has for them. */
const STAFF_ROLES = [
  { role: 'Original creator', names: ['Original Creator', 'Original Story'] },
  { role: 'Director', names: ['Director'] },
  { role: 'Series composition', names: ['Series Composition'] },
  { role: 'Character design', names: ['Character Design'] },
  { role: 'Art director', names: ['Art Director'] },
  { role: 'Sound director', names: ['Sound Director'] },
  { role: 'Music', names: ['Music'] },
]

// AniList sends at most 25 items for a nested list. A search instead of a lookup by id: a title that AniList does not
// have then gives an empty list instead of an error.
const QUERY = `query ($malId: Int) {
  Page(perPage: 1) {
    media(idMal: $malId, type: ANIME) {
      id
      episodes
      nextAiringEpisode { episode airingAt }
      airingSchedule(perPage: 25) { pageInfo { hasNextPage } nodes { episode airingAt } }
      trailer { id site }
      externalLinks { site url type isDisabled }
      characters(sort: [ROLE, RELEVANCE, ID], perPage: 25) {
        pageInfo { hasNextPage }
        edges {
          role
          node { id name { full native } image { medium } }
          voiceActors(language: JAPANESE, sort: [RELEVANCE, ID]) { id name { full native } image { medium } }
        }
      }
      staff(sort: [RELEVANCE, ID], perPage: 25) { edges { role node { id name { full } } } }
      recommendations(sort: [RATING_DESC], perPage: 12) {
        nodes {
          rating
          mediaRecommendation { idMal type isAdult title { romaji } format startDate { year } ${COVER_FIELDS} }
        }
      }
    }
  }
}`

const AIR_TIMES_QUERY = `query ($anilistId: Int, $episodes: [Int]) {
  Page(perPage: ${PAGE_SIZE}) {
    airingSchedules(mediaId: $anilistId, episode_in: $episodes) { episode airingAt }
  }
}`

const toAirTimes = (schedules: Schedule[]): AirTimes =>
  Object.fromEntries(schedules.map(({ episode, airingAt }) => [episode, airingAt]))

const isWebAddress = (url: string) => ['http:', 'https:'].includes(URL.parse(url)?.protocol ?? '')

/** A service can appear once per region or language. The first link is enough. */
function toStreaming(links: ExtrasMedia['externalLinks']): AnimeExtras['streaming'] {
  const services = new Map<string, string>()
  for (const { site, url, type, isDisabled } of links) {
    if (type === 'STREAMING' && !isDisabled && isWebAddress(url) && !services.has(site)) services.set(site, url)
  }
  return [...services].map(([name, url]) => ({ name, url }))
}

const toStaff = (edges: ExtrasMedia['staff']['edges']): StaffRole[] =>
  STAFF_ROLES.map(({ role, names }) => {
    // Some roles come with a space at the end.
    const people = edges.filter((edge) => names.includes(edge.role.trim())).map(({ node }) => node)
    return { role, people: [...new Map(people.map(({ id, name }) => [id, { id, name: name.full }])).values()] }
  }).filter(({ people }) => people.length > 0)

const toCast = ({ role, node, voiceActors: [voice] }: ExtrasMedia['characters']['edges'][number]): CastMember => ({
  id: node.id,
  name: node.name.full,
  image: node.image.medium,
  role: enumLabel(role),
  voice: voice ? { name: voice.name.full, nativeName: voice.name.native, image: voice.image.medium } : null,
})

const toRecommendations = (nodes: ExtrasMedia['recommendations']['nodes']): Recommendation[] =>
  nodes
    .flatMap(({ rating, mediaRecommendation: media }) => {
      if (!media?.idMal || media.type !== 'ANIME' || media.isAdult || rating <= 0) return []
      return {
        malId: media.idMal,
        title: media.title.romaji,
        cover: toCover(media.coverImage),
        info: [enumLabel(media.format), media.startDate.year].filter(Boolean).join(', '),
      }
    })
    .slice(0, RECOMMENDATIONS)

export function toExtras(media: ExtrasMedia): AnimeExtras {
  const { nextAiringEpisode: next, airingSchedule, trailer } = media
  const hasMoreAirTimes = airingSchedule.pageInfo?.hasNextPage ?? false
  return {
    anilistId: media.id,
    episodes: media.episodes,
    next: next && { episode: next.episode, airsAt: next.airingAt },
    airTimes: hasMoreAirTimes ? {} : toAirTimes(airingSchedule.nodes),
    hasMoreAirTimes,
    trailer: trailer?.site === 'youtube' ? trailer.id : null,
    streaming: toStreaming(media.externalLinks),
    cast: media.characters.edges.map(toCast),
    hasMoreCast: media.characters.pageInfo.hasNextPage,
    staff: toStaff(media.staff.edges),
    recommendations: toRecommendations(media.recommendations.nodes),
  }
}

/** Null when AniList does not have the title. */
export async function fetchExtras(malId: number, signal?: AbortSignal): Promise<AnimeExtras | null> {
  const { Page } = await anilist<{ Page: { media: ExtrasMedia[] } }>(QUERY, { malId }, signal)
  return Page.media[0] ? toExtras(Page.media[0]) : null
}

/** Air times of at most 50 chosen episodes, for shows that are too long for one request. */
export async function fetchAirTimes(anilistId: number, episodes: number[], signal?: AbortSignal): Promise<AirTimes> {
  const variables = { anilistId, episodes }
  const { Page } = await anilist<{ Page: { airingSchedules: Schedule[] } }>(AIR_TIMES_QUERY, variables, signal)
  return toAirTimes(Page.airingSchedules)
}
