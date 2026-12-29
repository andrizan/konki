import type { AnimeDetail } from '@/lib/anime-detail'
import { seasonLabel } from '@/lib/season'

const count = new Intl.NumberFormat('en')

export const formatCount = (value: number) => count.format(value)

/** For example "TV, 12 episodes, 24 min". */
export const describeFormat = ({ format, episodes, minutes }: Pick<AnimeDetail, 'format' | 'episodes' | 'minutes'>) =>
  [
    format,
    episodes !== null && episodes > 1 && `${episodes} episodes`,
    minutes !== null && (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`),
  ]
    .filter(Boolean)
    .join(', ')

/** Summary for search results. */
export function describeAnime(anime: AnimeDetail): string {
  const names = anime.englishTitle ? `${anime.title} (${anime.englishTitle})` : anime.title
  const facts = [
    anime.season && seasonLabel(anime.season),
    describeFormat(anime),
    anime.studios.length > 0 && `by ${anime.studios.join(' and ')}`,
  ].filter(Boolean)
  return `${names}: ${facts.join(', ')}. Air dates, trailers, voice actors, staff, and related anime.`
}
