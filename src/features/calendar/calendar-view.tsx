import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { ListBar } from '@/components/my-list/list-bar'
import { MyListProvider, useMyList } from '@/components/my-list/my-list-provider'
import { Providers } from '@/components/providers'
import { LoadError } from '@/components/ui/message'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Skeleton } from '@/components/ui/skeleton'
import { button, content, gutter } from '@/components/ui/styles'
import { type Airing, fetchAiringWeek } from '@/lib/anilist/airing'
import { addDays, mondayOf, offsetLabel, today } from '@/lib/date'
import { isFollowed } from '@/lib/list'
import { useHydrated } from '@/lib/use-hydrated'
import { searchWith, setUrlParams, useUrlParams } from '@/lib/use-url-params'

import { DayColumn } from './day-column'
import { DayTabs } from './day-tabs'
import { fetchMissingMalIds } from './mal-ids'
import { groupByDay } from './week'

type CalendarViewProps = {
  /** Monday from the URL, or null for the current week. */
  week: string | null
  /** UTC date the server rendered with. */
  serverToday: string
  /** Query string the server rendered with. */
  search: string
}

const SHOWS = [
  { value: 'all', label: 'All shows' },
  { value: 'mine', label: 'My list only' },
] as const

const NO_AIRINGS: Airing[] = []

function CalendarWeek({ week, serverToday, search }: CalendarViewProps) {
  const { userName, state } = useMyList()
  const params = useUrlParams(search)
  const onlyMine = userName !== null && params.get('shows') === 'mine'

  // The cached HTML is the same for everyone, so it uses UTC. Device time takes over right after hydration.
  const zone = useHydrated() ? 'device' : 'utc'
  const currentDay = zone === 'device' ? today(zone) : serverToday
  const monday = week ?? mondayOf(currentDay)

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['airing', monday],
    queryFn: ({ signal }) => fetchAiringWeek(monday, signal),
  })

  // Titles without an id link to AniList until the browser has looked them up.
  const { data: malIds } = useQuery({
    queryKey: ['missing-mal-ids', monday],
    queryFn: ({ signal }) => fetchMissingMalIds(data ?? NO_AIRINGS, signal),
    enabled: data?.some(({ malId }) => malId === null) ?? false,
  })

  const [picked, setPicked] = useState<string | null>(null)
  const airings = (data ?? NO_AIRINGS)
    .map((airing) => ({ ...airing, malId: airing.malId ?? malIds?.get(airing.anilistId) ?? null }))
    .filter(({ malId }) => !onlyMine || isFollowed(state.entries.get(malId ?? 0)))
  const days = groupByDay(airings, monday, zone)
  const fallback = days.some(({ key }) => key === currentDay) ? currentDay : monday
  const selected = picked ?? fallback
  const episodes = days
    .flatMap((day) => day.airings)
    .reduce((sum, { firstEpisode, lastEpisode }) => sum + lastEpisode - firstEpisode + 1, 0)

  function renderDays() {
    if (!data) {
      if (isError && !isFetching) return <LoadError what="the calendar" retry={() => void refetch()} />
      return <Skeleton label="Loading the calendar" />
    }
    return (
      <div className="grid gap-1.5 @wide:grid-cols-7">
        {days.map((day) => (
          <DayColumn
            key={day.key}
            day={day}
            zone={zone}
            selected={day.key === selected}
            picked={day.key === picked}
            emptyText={onlyMine ? 'Nothing from your list' : 'No episodes'}
          />
        ))}
      </div>
    )
  }

  const linkTo = (target: string | null) => `/calendar${searchWith(params, { week: target })}`

  return (
    <>
      {/* Continues the band of the page header. The overlap hides a hairline gap between the two. */}
      <div className={`-mt-px bg-band pt-8 text-on-band ${gutter}`}>
        <div className={content}>
          <DayTabs days={days} currentDay={currentDay} selected={selected} onSelect={setPicked} />
        </div>
      </div>
      <div className={`pt-7 pb-10 ${gutter}`}>
        <div className={`${content} flex flex-col gap-5`}>
          {renderDays()}
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {userName !== null && (
              <SegmentedControl
                label="Shows"
                options={SHOWS}
                value={onlyMine ? 'mine' : 'all'}
                onChange={(next) => setUrlParams({ shows: next === 'mine' ? next : null }, 'replace')}
              />
            )}
            <nav aria-label="Weeks" className="flex flex-wrap gap-3">
              <a href={linkTo(addDays(monday, -7))} rel="nofollow" className={button}>
                Previous week
              </a>
              <a href={linkTo(addDays(monday, 7))} rel="nofollow" className={button}>
                Next week
              </a>
              {week && (
                <a href={linkTo(null)} className={button}>
                  This week
                </a>
              )}
            </nav>
            <p className="text-mute @wide:ml-auto">
              {data && `${episodes} ${episodes === 1 ? 'episode' : 'episodes'}. `}Times in {offsetLabel(zone)}
            </p>
          </div>
          <ListBar />
        </div>
      </div>
    </>
  )
}

export const CalendarView = (props: CalendarViewProps) => (
  <Providers>
    <MyListProvider>
      <CalendarWeek {...props} />
    </MyListProvider>
  </Providers>
)
