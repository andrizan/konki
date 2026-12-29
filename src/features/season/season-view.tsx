import { useQuery } from '@tanstack/react-query'
import { useRef } from 'react'

import { ListBar } from '@/components/my-list/list-bar'
import { MyListProvider } from '@/components/my-list/my-list-provider'
import { Providers } from '@/components/providers'
import { LoadError, Message } from '@/components/ui/message'
import { Pagination } from '@/components/ui/pagination'
import { Reveal } from '@/components/ui/reveal'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchAnilistIds, fetchSeasonAnime } from '@/lib/anilist/season-anime'
import type { Anime } from '@/lib/anime'
import { paginate } from '@/lib/paginate'
import { seasonLabel, type SeasonRef } from '@/lib/season'
import { setUrlParams, useUrlParams } from '@/lib/use-url-params'

import { ActiveTags } from './active-tags'
import { filterAnime, readListParams, sortAnime, tagsOf, valuesOf } from './list'
import { SeasonPosters } from './season-posters'
import { SeasonTable } from './season-table'
import { SeasonToolbar } from './season-toolbar'
import type { TagField } from './tag-links'

type SeasonViewProps = {
  season: SeasonRef
  /** Null when the server could not reach MyAnimeList. */
  initialAnime: Anime[] | null
  /** Query string the server rendered with. */
  search: string
}

const NO_ANIME: Anime[] = []

const CLEARED = { q: null, format: null, status: null, genre: null, studio: null, page: null }

const knownOr = (values: Set<string>, value: string | null) => (value !== null && values.has(value) ? value : null)

function SeasonList({ season, initialAnime, search }: SeasonViewProps) {
  const params = useUrlParams(search)
  const { query, sort, view, size, page, ...wanted } = readListParams(params)
  const viewRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLElement>(null)

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['season', season.year, season.season],
    queryFn: ({ signal }) => fetchSeasonAnime(season, signal),
    initialData: initialAnime ?? undefined,
  })

  // MyAnimeList does not know the AniList ids, so the AniList links appear once the browser has looked them up.
  const { data: anilistIds } = useQuery({
    queryKey: ['anilist-ids', season.year, season.season],
    queryFn: ({ signal }) =>
      fetchAnilistIds(
        (initialAnime ?? NO_ANIME).map(({ id }) => id),
        signal,
      ),
    enabled: Boolean(initialAnime?.length),
  })

  const label = `Anime of ${seasonLabel(season)}`
  const all = data ?? NO_ANIME
  const formats = valuesOf(all, 'format')
  const statuses = valuesOf(all, 'status')
  // A link from another season can ask for a value that this season does not have.
  const filters = {
    query,
    format: formats.find((value) => value === wanted.format) ?? null,
    status: statuses.find((value) => value === wanted.status) ?? null,
    genre: knownOr(tagsOf(all, 'genres'), wanted.genre),
    studio: knownOr(tagsOf(all, 'studios'), wanted.studio),
  }
  const matches = sortAnime(filterAnime(all, filters), sort)
  const current = paginate(matches, page, size)
  const items = current.items.map((anime) => ({
    ...anime,
    anilistId: anime.anilistId ?? anilistIds?.get(anime.id) ?? null,
  }))

  function goToPage(next: number) {
    setUrlParams({ page: next === 1 ? null : next }, 'push')
    listRef.current?.focus({ preventScroll: true })
    listRef.current?.scrollIntoView()
  }

  /** The pressed link or button can go away with the change, so the focus moves to the list. */
  function setTag(field: TagField, value: string | null) {
    setUrlParams({ [field]: value, page: null }, 'push')
    listRef.current?.focus({ preventScroll: true })
    const top = viewRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) viewRef.current?.scrollIntoView()
  }

  const tagFilter = { params, genre: filters.genre, studio: filters.studio, onPick: setTag }

  function renderList() {
    if (!data) {
      if (isError && !isFetching) return <LoadError what="titles" retry={() => void refetch()} />
      return <Skeleton label="Loading titles" />
    }
    if (data.length === 0) return <Message title="No titles for this season yet">Pick another season or year.</Message>
    if (matches.length === 0) {
      return (
        <Message
          title="No titles match"
          action={{
            label: 'Clear search and filters',
            onClick: () => setUrlParams(CLEARED, 'replace'),
          }}
        >
          Try a shorter title, a genre, or a studio name, or another format or status.
        </Message>
      )
    }
    return (
      <Reveal id={`${view}-${size}-${current.page}`}>
        {view === 'posters' ? (
          <SeasonPosters anime={items} filter={tagFilter} />
        ) : (
          <SeasonTable anime={items} label={label} sort={sort} filter={tagFilter} />
        )}
      </Reveal>
    )
  }

  return (
    <div ref={viewRef} className="flex flex-col gap-5">
      <SeasonToolbar
        filters={filters}
        formats={formats}
        statuses={statuses}
        sort={sort}
        view={view}
        size={size}
        total={data ? matches.length : null}
      />
      <ActiveTags tags={filters} onRemove={(field) => setTag(field, null)} />
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users scroll the wide table from here */}
      <section ref={listRef} tabIndex={0} aria-label={label} className="scroll-mt-5 overflow-x-auto">
        {renderList()}
      </section>
      {current.pageCount > 1 && (
        <Pagination params={params} page={current.page} pageCount={current.pageCount} onSelect={goToPage} />
      )}
      <ListBar />
    </div>
  )
}

export const SeasonView = (props: SeasonViewProps) => (
  <Providers>
    <MyListProvider>
      <SeasonList {...props} />
    </MyListProvider>
  </Providers>
)
