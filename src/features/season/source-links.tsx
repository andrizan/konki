import { inlineLink } from '@/components/ui/styles'
import { anilistUrl, malUrl } from '@/lib/anilist/labels'
import type { Anime } from '@/lib/anilist/season-anime'

const link = `${inlineLink} inline-flex items-center @max-wide:min-h-control @wide:min-h-6`

export const SourceLinks = ({ anime }: { anime: Pick<Anime, 'id' | 'malId' | 'title'> }) => (
  <span className="flex gap-4 text-meta @max-wide:order-last @max-wide:w-full">
    {anime.malId && (
      <a href={malUrl(anime.malId)} className={link}>
        MyAnimeList<span className="sr-only">: {anime.title}</span>
      </a>
    )}
    <a href={anilistUrl(anime.id)} className={link}>
      AniList<span className="sr-only">: {anime.title}</span>
    </a>
  </span>
)
