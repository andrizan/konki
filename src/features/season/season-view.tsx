import { useQuery } from '@tanstack/react-query'
import { useRef } from 'react'

import { Providers } from '@/components/providers'
import { LoadError, Message } from '@/components/ui/message'
import { Reveal } from '@/components/ui/reveal'
import { Skeleton } from '@/components/ui/skeleton'
import { type Anime, fetchSeasonAnime } from '@/lib/anilist/season-anime'
import { seasonLabel, type SeasonRef } from '@/lib/season'
import { setUrlParams, useUrlParams } from '@/lib/use-url-params'

import { filterAnime, paginate, readListParams } from './list'
import { Pagination } from './pagination'
import { SeasonPosters } from './season-posters'
import { SeasonTable } from './season-table'
import { SeasonToolbar } from './season-toolbar'

type SeasonViewProps = {
  season: SeasonRef
  /** Null when the server could not reach AniList. */
  initialAnime: Anime[] | null
  /** Query string the server rendered with. */
  search: string
}

const NO_ANIME: Anime[] = []

function SeasonList({ season, initialAnime, search }: SeasonViewProps) {
  const params = useUrlParams(search)
  const { query, view, size, page } = readListParams(params)
  const listRef = useRef<HTMLElement>(null)

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['season', season.year, season.season],
    queryFn: ({ signal }) => fetchSeasonAnime(season, signal),
    initialData: initialAnime ?? undefined,
  })

  const label = `Anime of ${seasonLabel(season)}`
  const matches = filterAnime(data ?? NO_ANIME, query)
  const current = paginate(matches, page, size)

  function goToPage(next: number) {
    setUrlParams({ page: next === 1 ? null : next }, 'push')
    listRef.current?.focus({ preventScroll: true })
    listRef.current?.scrollIntoView()
  }

  function renderList() {
    if (!data) {
      if (isError && !isFetching) return <LoadError what="titles" retry={() => void refetch()} />
      return <Skeleton label="Loading titles" />
    }
    if (data.length === 0) return <Message title="No titles for this season yet">Pick another season or year.</Message>
    if (matches.length === 0) {
      return (
        <Message
          title="No titles match your search"
          action={{ label: 'Clear search', onClick: () => setUrlParams({ q: null, page: null }, 'replace') }}
        >
          Try a shorter title, a genre, or a studio name.
        </Message>
      )
    }
    const List = view === 'posters' ? SeasonPosters : SeasonTable
    return (
      <Reveal id={`${view}-${size}-${current.page}`}>
        <List anime={current.items} label={label} />
      </Reveal>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <SeasonToolbar query={query} view={view} size={size} total={data ? matches.length : null} />
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users scroll the wide table from here */}
      <section ref={listRef} tabIndex={0} aria-label={label} className="scroll-mt-5 overflow-x-auto">
        {renderList()}
      </section>
      {current.pageCount > 1 && (
        <Pagination params={params} page={current.page} pageCount={current.pageCount} onSelect={goToPage} />
      )}
    </div>
  )
}

export const SeasonView = (props: SeasonViewProps) => (
  <Providers>
    <SeasonList {...props} />
  </Providers>
)
