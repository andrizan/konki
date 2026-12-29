import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink } from '@/components/ui/styles'
import { type Anime, anilistUrl, malUrl } from '@/lib/anime'

const link = `${inlineLink} inline-flex items-center @max-wide:min-h-control @wide:min-h-6`

export const SourceLinks = ({ anime }: { anime: Pick<Anime, 'malId' | 'anilistId' | 'title'> }) => {
  const sites = [
    { name: 'MyAnimeList', url: anime.malId && malUrl(anime.malId) },
    { name: 'AniList', url: anime.anilistId && anilistUrl(anime.anilistId) },
  ]
  return (
    <span className="flex gap-4 text-meta @max-wide:order-last @max-wide:w-full">
      {sites.map(
        ({ name, url }) =>
          url && (
            <ExternalLink key={name} href={url} className={link}>
              {name}
              <span className="sr-only">: {anime.title}</span>
            </ExternalLink>
          ),
      )}
    </span>
  )
}
