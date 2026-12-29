import { Fragment, type ReactNode } from 'react'

import { ExternalLink } from '@/components/ui/external-link'
import { inlineLink } from '@/components/ui/styles'
import { anilistUrl, malUrl } from '@/lib/anime'
import type { AnimeDetail } from '@/lib/anime-detail'
import { seasonPath, type SeasonRef } from '@/lib/season'
import { searchWith } from '@/lib/use-url-params'

import { describeFormat, formatCount } from './describe'

type TagsProps = { field: 'genre' | 'studio'; values: string[]; season: SeasonRef | null }

/** Each value opens the season of the title, filtered on that value. */
const Tags = ({ field, values, season }: TagsProps) =>
  values.map((value, index) => (
    <Fragment key={value}>
      {index > 0 && ', '}
      {season ? (
        <a
          href={seasonPath(season) + searchWith(new URLSearchParams(), { [field]: value })}
          rel="nofollow"
          className={inlineLink}
        >
          {value}
        </a>
      ) : (
        value
      )}
    </Fragment>
  ))

const siteLink = `${inlineLink} inline-flex min-h-control items-center`

type FactsProps = { anime: AnimeDetail; season: SeasonRef | null; anilistId: number | null }

export function Facts({ anime, season, anilistId }: FactsProps) {
  const { studios, genres, status } = anime
  const facts: [string, ReactNode][] = [
    ['Format', describeFormat(anime)],
    [status === 'finished' ? 'Aired' : 'Airs', anime.aired],
    ['Studio', studios.length > 0 && <Tags field="studio" values={studios} season={season} />],
    ['Source', anime.source],
    ['Genres', genres.length > 0 && <Tags field="genre" values={genres} season={season} />],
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
