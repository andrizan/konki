import { type Anime, anilistUrl, malUrl } from '@/lib/anime'

import { textLink } from './styles'

type TitleLinkProps = {
  anime: Pick<Anime, 'malId' | 'anilistId' | 'title'>
  className?: string
}

/** Opens MyAnimeList, or AniList for titles that MyAnimeList does not have yet. */
export const TitleLink = ({ anime, className = '' }: TitleLinkProps) => (
  <a
    href={malUrl(anime.malId) ?? anilistUrl(anime.anilistId) ?? undefined}
    className={`${textLink} leading-snug font-bold text-pretty wrap-anywhere ${className}`}
  >
    {anime.title}
  </a>
)
