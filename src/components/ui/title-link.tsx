import { type Anime, anilistUrl, animePath } from '@/lib/anime'

import { ExternalLink } from './external-link'
import { textLink } from './styles'

type TitleLinkProps = {
  anime: Pick<Anime, 'malId' | 'anilistId' | 'title'>
  className?: string
}

/** Opens the page of the title, or AniList for titles that MyAnimeList does not have yet. */
export function TitleLink({ anime, className = '' }: TitleLinkProps) {
  const style = `${textLink} leading-snug font-bold text-pretty wrap-anywhere ${className}`
  if (anime.malId !== null) {
    return (
      <a href={animePath(anime.malId)} className={style}>
        {anime.title}
      </a>
    )
  }
  return (
    <ExternalLink href={anilistUrl(anime.anilistId ?? 0)} className={style}>
      {anime.title}
    </ExternalLink>
  )
}
