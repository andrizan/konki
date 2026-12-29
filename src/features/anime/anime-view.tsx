import { useQuery } from '@tanstack/react-query'

import { ListBar } from '@/components/my-list/list-bar'
import { MyListProvider } from '@/components/my-list/my-list-provider'
import { Providers } from '@/components/providers'
import { Cover } from '@/components/ui/cover'
import { LoadError } from '@/components/ui/message'
import { Skeleton } from '@/components/ui/skeleton'
import { sectionTitle } from '@/components/ui/styles'
import { fetchExtras } from '@/lib/anilist/anime-extras'
import type { AnimeDetail } from '@/lib/anime-detail'
import type { Broadcaster } from '@/lib/broadcaster'
import type { SeasonRef } from '@/lib/season'

import { Cast } from './cast'
import { formatCount } from './describe'
import { EpisodeStrip } from './episode-strip'
import { Facts } from './facts'
import { Gallery } from './gallery'
import { ListPanel } from './list-panel'
import { Recommendations } from './recommendations'
import { Related } from './related'
import { Staff } from './staff'
import { Streaming } from './streaming'
import { Videos } from './videos'

type AnimeViewProps = {
  anime: AnimeDetail
  /** Null when the season has no page on this site. */
  season: SeasonRef | null
  /** Official broadcasters in Indonesia. */
  broadcasters: Broadcaster[]
}

const Score = ({ score, scores, rank, members }: AnimeDetail) => (
  <div className="min-w-0">
    {score === null ? (
      <p className="text-[1.375rem] leading-tight font-bold">No score yet</p>
    ) : (
      <p className="text-[2.75rem] leading-tight font-bold">
        <span className="sr-only">Score </span>
        {score.toFixed(2)}
      </p>
    )}
    <p className="text-[0.875rem] text-mute">
      {score === null
        ? `${formatCount(members)} members have it on their list`
        : `${formatCount(scores)} scores${rank === null ? '' : `, ranked #${formatCount(rank)}`}`}
    </p>
  </div>
)

const Synopsis = ({ synopsis, credit }: AnimeDetail) => (
  <section aria-labelledby="synopsis" className="flex flex-[999_1_27.5rem] flex-col gap-2.5">
    <h2 id="synopsis" className={sectionTitle}>
      Synopsis
    </h2>
    {synopsis.length === 0 && <p className="text-mute">MyAnimeList has no synopsis yet.</p>}
    {synopsis.map((paragraph) => (
      <p key={paragraph} className="max-w-[36em] text-[1.0625rem] leading-relaxed text-pretty whitespace-pre-line">
        {paragraph}
      </p>
    ))}
    {credit && <p className="text-meta text-mute">{credit}</p>}
  </section>
)

function AnimeSections({ anime, season, broadcasters }: AnimeViewProps) {
  // Undefined while it loads or when it failed, null when AniList does not have the title.
  const {
    data: extras,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['anime-extras', anime.malId],
    queryFn: ({ signal }) => fetchExtras(anime.malId, signal),
  })
  const hasFailed = isError && !isFetching
  const trailer = extras?.trailer ? [{ title: 'Trailer', youtubeId: extras.trailer, date: null }] : []
  const videos = anime.videos.length > 0 ? anime.videos : trailer
  const hasGallery = anime.pictures.length > 1

  return (
    <>
      <div className="@max-wide:flex @max-wide:flex-col @max-wide:gap-8 @wide:grid @wide:grid-cols-[12.5rem_minmax(0,1fr)] @wide:grid-rows-[auto_1fr_auto] @wide:gap-x-10 @desk:grid-cols-[17.5rem_minmax(0,1fr)] @desk:gap-x-12">
        {/* Reaches up into the band of the page header. */}
        <div className="relative -mt-24 flex items-end gap-4 @wide:-mt-57 @wide:flex-col @wide:items-stretch @wide:gap-5 @wide:pb-5 @desk:-mt-81">
          <Cover
            cover={anime.cover}
            sizes="(width < 47.5rem) 124px, (width < 67.5rem) 200px, 280px"
            eager
            priority
            className="h-44 w-31 rounded-control! @wide:h-71 @wide:w-50 @desk:h-99 @desk:w-70"
          />
          <Score {...anime} />
        </div>

        <div className="flex min-w-0 flex-col gap-8 @wide:col-start-2 @wide:row-span-2 @wide:row-start-1 @wide:gap-10 @wide:pb-12">
          <ListPanel anime={anime} />
          <EpisodeStrip anime={anime} extras={extras} hasFailed={hasFailed} />
          <div className="flex flex-wrap gap-x-14 gap-y-9">
            <Synopsis {...anime} />
            <Streaming
              services={extras === null ? [] : extras?.streaming}
              hasFailed={hasFailed}
              broadcasters={broadcasters}
            />
          </div>
        </div>

        <Facts anime={anime} season={season} anilistId={extras?.anilistId ?? null} />

        <div className="flex min-w-0 flex-col gap-10 @wide:col-span-2 @wide:row-start-3 @wide:gap-12">
          {(videos.length > 0 || hasGallery) && (
            <div
              className={`grid items-start gap-x-14 gap-y-10 ${videos.length > 0 && hasGallery ? '@desk:grid-cols-[minmax(0,1fr)_29.75rem]' : ''}`}
            >
              <Videos videos={videos} />
              {hasGallery && <Gallery title={anime.title} pictures={anime.pictures} />}
            </div>
          )}
          {hasFailed && <LoadError what="air times, cast, and staff" retry={() => void refetch()} />}
          {extras === undefined && !hasFailed && <Skeleton label="Loading cast and staff" />}
          {extras && (extras.cast.length > 0 || extras.staff.length > 0) && (
            <div className="grid items-start gap-x-14 gap-y-10 @desk:grid-cols-[minmax(0,1fr)_21.25rem]">
              {extras.cast.length > 0 && <Cast malId={anime.malId} extras={extras} />}
              {extras.staff.length > 0 && <Staff malId={anime.malId} extras={extras} />}
            </div>
          )}
          {anime.related.length > 0 && <Related related={anime.related} />}
          {extras && extras.recommendations.length > 0 && <Recommendations anime={extras.recommendations} />}
        </div>
      </div>
      <ListBar />
    </>
  )
}

export const AnimeView = (props: AnimeViewProps) => (
  <Providers>
    <MyListProvider>
      <AnimeSections {...props} />
    </MyListProvider>
  </Providers>
)
