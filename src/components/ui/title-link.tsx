import { anilistUrl, malUrl } from '@/lib/anilist/labels'

import { textLink } from './styles'

type TitleLinkProps = {
  anime: { id: number; malId: number | null; title: string }
  className?: string
}

/** Opens MyAnimeList, or AniList for titles that MyAnimeList does not have yet. */
export const TitleLink = ({ anime, className = '' }: TitleLinkProps) => (
  <a
    href={anime.malId ? malUrl(anime.malId) : anilistUrl(anime.id)}
    className={`${textLink} leading-snug font-bold text-pretty wrap-anywhere ${className}`}
  >
    {anime.title}
  </a>
)
