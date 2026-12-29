import { Fragment, type ReactNode } from 'react'

import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink } from '@/components/ui/styles'
import { anilistUrl, malStudioUrl, malUrl } from '@/lib/anime'
import type { AnimeDetail } from '@/lib/anime-detail'
import { seasonPath, type SeasonRef } from '@/lib/season'
import { searchWith } from '@/lib/use-url-params'

import { describeFormat, formatCount } from './describe'

const Studios = ({ studios }: { studios: AnimeDetail['studioPages'] }) =>
  studios.map(({ id, name }, index) => (
    <Fragment key={id}>
      {index > 0 && ', '}
      <ExternalLink href={malStudioUrl(id)} className={inlineLink}>
        {name}
      </ExternalLink>
    </Fragment>
  ))

/** Each genre opens the season of the title, filtered on that genre. */
const Genres = ({ genres, season }: { genres: string[]; season: SeasonRef | null }) =>
  genres.map((genre, index) => (
    <Fragment key={genre}>
      {index > 0 && ', '}
      {season ? (
        <a
          href={seasonPath(season) + searchWith(new URLSearchParams(), { genre })}
          rel="nofollow"
          className={inlineLink}
        >
          {genre}
        </a>
      ) : (
        genre
      )}
    </Fragment>
  ))

const siteLink = `${inlineLink} inline-flex min-h-control items-center`

type FactsProps = { anime: AnimeDetail; season: SeasonRef | null; anilistId: number | null }

export function Facts({ anime, season, anilistId }: FactsProps) {
  const { studioPages, genres, status } = anime
  const facts: [string, ReactNode][] = [
    ['Format', describeFormat(anime)],
    [status === 'finished' ? 'Aired' : 'Airs', anime.aired],
    ['Studio', studioPages.length > 0 && <Studios studios={studioPages} />],
    ['Source', anime.source],
    ['Genres', genres.length > 0 && <Genres genres={genres} season={season} />],
    ['Rating', anime.rating],
    ['Members', formatCount(anime.members)],
  ]
  return (
    <section aria-label="Details" className="@wide:col-start-1 @wide:row-start-2 @wide:pb-10">
      <dl className="border-t border-line text-cell">
        {facts.map(
          ([name, value]) =>
            value && (
              <div
                key={name}
                className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-baseline gap-3 border-b border-line py-2.5"
              >
                <dt className="text-mute">{name}</dt>
                <dd className="text-pretty">{value}</dd>
              </div>
            ),
        )}
      </dl>
      <p className="flex flex-wrap gap-x-5 text-cell">
        <ExternalLink href={malUrl(anime.malId)} className={siteLink}>
          MyAnimeList
        </ExternalLink>
        {anilistId !== null && (
          <ExternalLink href={anilistUrl(anilistId)} className={siteLink}>
            AniList
          </ExternalLink>
        )}
      </p>
    </section>
  )
}
