import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { ListBar } from '@/components/my-list/list-bar'
import { loginAgain } from '@/components/my-list/login-again'
import { MyListProvider, useMyList } from '@/components/my-list/my-list-provider'
import { Providers } from '@/components/providers'
import { ExternalLink } from '@/components/ui/external-link'
import { LoadError, Message } from '@/components/ui/message'
import { Pagination } from '@/components/ui/pagination'
import { Reveal } from '@/components/ui/reveal'
import { Skeleton } from '@/components/ui/skeleton'
import { content, gutter, inlineLink } from '@/components/ui/styles'
import { fetchNextEpisodes } from '@/lib/anilist/next-episodes'
import { LIST_STATUSES, type ListEntry } from '@/lib/list'
import { paginate, readPage } from '@/lib/paginate'
import { setUrlParams, useUrlParams } from '@/lib/use-url-params'

import { EntryRow } from './entry-row'
import { StatusTabs } from './status-tabs'

const PAGE_SIZE = 50
const EAGER_ROWS = 5

type MyListViewProps = {
  /** Query string the server rendered with. */
  search: string
}

function MyListEntries({ search }: MyListViewProps) {
  const { userName, state, store, isError, reload, undoRef } = useMyList()
  const params = useUrlParams(search)
  const status = LIST_STATUSES.find(({ id }) => id === params.get('status')) ?? LIST_STATUSES[0]
  const listRef = useRef<HTMLElement>(null)
  const rowLeft = useRef(false)

  const entries = userName === null ? null : [...state.entries.values()]
  const matches = entries?.filter((entry) => entry.status === status.id) ?? []
  const current = paginate(matches, readPage(params), PAGE_SIZE)

  const watching = status.id === 'watching' ? current.items.map(({ malId }) => malId) : []
  const { data: nextEpisodes } = useQuery({
    queryKey: ['next-episodes', watching],
    queryFn: ({ signal }) => fetchNextEpisodes(watching, signal),
    enabled: watching.length > 0,
    // A title that leaves the page changes the key. The other rows keep their air times meanwhile.
    placeholderData: (previous) => previous,
  })

  // The row of the pressed control is gone, so the focus moves to the button that brings it back.
  useEffect(() => {
    if (!rowLeft.current) return
    rowLeft.current = false
    undoRef.current?.focus()
  })

  function change(entry: ListEntry, after: ListEntry | null, notice: string) {
    rowLeft.current = after?.status !== entry.status
    store.change(entry.malId, after, notice)
  }

  function goToPage(next: number) {
    setUrlParams({ page: next === 1 ? null : next }, 'push')
    listRef.current?.focus({ preventScroll: true })
    listRef.current?.scrollIntoView()
  }

  function renderEntries() {
    if (userName === null) {
      if (state.expired) {
        return (
          <Message title="Your MyAnimeList login expired" action={loginAgain()}>
            Log in again to keep editing your list.
          </Message>
        )
      }
      if (isError) return <LoadError what="your list" source="MyAnimeList" retry={reload} />
      return <Skeleton label="Loading your list" />
    }
    return (
      <>
        <p className="border-b border-line pb-4">
          <ExternalLink href={`https://myanimelist.net/profile/${encodeURIComponent(userName)}`} className={inlineLink}>
            {userName}
          </ExternalLink>{' '}
          on MyAnimeList
        </p>
        <section
          ref={listRef}
          tabIndex={-1}
          aria-label={`${status.name}, ${matches.length} ${matches.length === 1 ? 'title' : 'titles'}`}
          className="scroll-mt-5 outline-none"
        >
          <Reveal id={`${status.id}-${current.page}`}>
            {matches.length === 0 ? (
              <p className="py-12 text-center text-mute">
                Nothing here yet. Add titles from{' '}
                <a href="/" className={inlineLink}>
                  Seasonal
                </a>
                .
              </p>
            ) : (
              // Safari drops list semantics when bullets are removed, hence the explicit role.
              // oxlint-disable-next-line jsx-a11y/no-redundant-roles
              <ul role="list">
                {current.items.map((entry, index) => (
                  <EntryRow
                    key={entry.malId}
                    entry={entry}
                    next={status.id === 'watching' ? nextEpisodes?.get(entry.malId) : undefined}
                    eager={index < EAGER_ROWS}
                    onChange={(after, notice) => change(entry, after, notice)}
                  />
                ))}
              </ul>
            )}
          </Reveal>
        </section>
        {current.pageCount > 1 && (
          <Pagination params={params} page={current.page} pageCount={current.pageCount} onSelect={goToPage} />
        )}
        <ListBar />
      </>
    )
  }

  return (
    <>
      {/* Continues the band of the page header. The overlap hides a hairline gap between the two. */}
      <div className={`-mt-px bg-band pt-8 text-on-band ${gutter}`}>
        <div className={content}>
          <StatusTabs
            entries={entries}
            selected={status.id}
            onSelect={(id) => setUrlParams({ status: id === LIST_STATUSES[0].id ? null : id, page: null }, 'replace')}
          />
        </div>
      </div>
      <div className={`pt-7 pb-10 ${gutter}`}>
        <div className={`${content} flex flex-col`}>{renderEntries()}</div>
      </div>
    </>
  )
}

export const MyListView = (props: MyListViewProps) => (
  <Providers>
    <MyListProvider>
      <MyListEntries {...props} />
    </MyListProvider>
  </Providers>
)
