import { anilist, PAGE_SIZE, pages } from './client'

export type NextEpisode = { episode: number; airsAt: number }

type NextEpisodeMedia = { idMal: number; nextAiringEpisode: { episode: number; airingAt: number } | null }

/** Finds when the next episode of each MyAnimeList title airs. Titles without a scheduled episode are left out. */
export async function fetchNextEpisodes(malIds: number[], signal?: AbortSignal): Promise<Map<number, NextEpisode>> {
  const query = `query ($malIds: [Int]) {
    ${pages(
      Math.ceil(malIds.length / PAGE_SIZE),
      'media(idMal_in: $malIds, type: ANIME) { idMal nextAiringEpisode { episode airingAt } }',
    )}
  }`
  const data = await anilist<Record<string, { media: NextEpisodeMedia[] }>>(query, { malIds }, signal)
  return new Map(
    Object.values(data).flatMap(({ media }) =>
      media.flatMap(({ idMal, nextAiringEpisode: next }): [number, NextEpisode][] =>
        next ? [[idMal, { episode: next.episode, airsAt: next.airingAt }]] : [],
      ),
    ),
  )
}
