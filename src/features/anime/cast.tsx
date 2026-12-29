import { Cover } from '@/components/ui/cover'
import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink, sectionTitle, textLink } from '@/components/ui/styles'
import type { AnimeExtras } from '@/lib/anilist/anime-extras'
import { malCastUrl, malCharacterUrl, malPersonUrl } from '@/lib/anime'

import { useMore } from './use-more'

const SHOWN = 6

const Portrait = ({ image }: { image: string }) => (
  <Cover cover={{ src: image, color: null }} sizes="48px" eager={false} className="h-16 w-12" />
)

export function Cast({ malId, extras }: { malId: number; extras: AnimeExtras }) {
  const { shown, more } = useMore(extras.cast, SHOWN, 'characters')
  return (
    <section aria-labelledby="cast" className="min-w-0">
      <h2 id="cast" className={`${sectionTitle} mb-2.5`}>
        Characters and voice actors
      </h2>
      {/* Safari drops list semantics when bullets are removed, hence the explicit role. */}
      <ul
        role="list" // oxlint-disable-line jsx-a11y/no-redundant-roles
        className="grid gap-x-10 text-cell leading-snug @wide:grid-cols-2"
      >
        {shown.map(({ id, name, image, role, voice }) => (
          <li
            key={id}
            className="grid grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2.5 border-b border-line py-2.5 first:border-t @wide:gap-3 @wide:nth-2:border-t"
          >
            <Portrait image={image} />
            <div>
              <ExternalLink href={malCharacterUrl(name)} className={`${textLink} font-bold wrap-anywhere`}>
                {name}
              </ExternalLink>
              <p className="text-meta text-mute">{role}</p>
            </div>
            {voice && (
              <>
                <div className="text-right">
                  <ExternalLink href={malPersonUrl(voice.name)} className={`${textLink} font-bold wrap-anywhere`}>
                    {voice.name}
                  </ExternalLink>
                  {voice.nativeName && (
                    <p lang="ja" className="text-meta text-mute">
                      {voice.nativeName}
                    </p>
                  )}
                </div>
                <Portrait image={voice.image} />
              </>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-x-6">
        {more}
        {extras.hasMoreCast && (
          <ExternalLink
            href={malCastUrl(malId)}
            className={`${inlineLink} inline-flex min-h-control items-center text-cell`}
          >
            All characters on MyAnimeList
          </ExternalLink>
        )}
      </div>
    </section>
  )
}
