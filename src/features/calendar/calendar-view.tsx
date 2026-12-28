import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Providers } from '@/components/providers'
import { LoadError } from '@/components/ui/message'
import { Skeleton } from '@/components/ui/skeleton'
import { button, content, gutter } from '@/components/ui/styles'
import { type Airing, fetchAiringWeek } from '@/lib/anilist/airing'
import { addDays, mondayOf, offsetLabel, today } from '@/lib/date'
import { useHydrated } from '@/lib/use-hydrated'

import { DayColumn } from './day-column'
import { DayTabs } from './day-tabs'
import { groupByDay } from './week'

type CalendarViewProps = {
  /** Monday from the URL, or null for the current week. */
  week: string | null
  /** UTC date the server rendered with. */
  serverToday: string
  /** Null when the server could not reach AniList. */
  initialAirings: Airing[] | null
}

const NO_AIRINGS: Airing[] = []

function CalendarWeek({ week, serverToday, initialAirings }: CalendarViewProps) {
  // The cached HTML is the same for everyone, so it uses UTC. Device time takes over right after hydration.
  const zone = useHydrated() ? 'device' : 'utc'
  const currentDay = zone === 'device' ? today(zone) : serverToday
  const monday = week ?? mondayOf(currentDay)
  const serverMonday = week ?? mondayOf(serverToday)

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['airing', monday],
    queryFn: ({ signal }) => fetchAiringWeek(monday, signal),
    initialData: monday === serverMonday ? (initialAirings ?? undefined) : undefined,
  })

  const [picked, setPicked] = useState<string | null>(null)
  const days = groupByDay(data ?? NO_AIRINGS, monday, zone)
  const fallback = days.some(({ key }) => key === currentDay) ? currentDay : monday
  const selected = picked ?? fallback
  const episodes = days
    .flatMap(({ airings }) => airings)
    .reduce((sum, { firstEpisode, lastEpisode }) => sum + lastEpisode - firstEpisode + 1, 0)

  function renderDays() {
    if (!data) {
      if (isError && !isFetching) return <LoadError what="the calendar" retry={() => void refetch()} />
      return <Skeleton label="Loading the calendar" />
    }
    return (
      <div className="grid gap-1.5 @wide:grid-cols-7">
        {days.map((day) => (
          <DayColumn key={day.key} day={day} zone={zone} selected={day.key === selected} picked={day.key === picked} />
        ))}
      </div>
    )
  }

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
          <nav
            aria-label="Weeks"
            className="flex flex-wrap items-center gap-3 border-t border-line pt-5 @max-wide:justify-between"
          >
            <a href={`/calendar?week=${addDays(monday, -7)}`} rel="nofollow" className={button}>
              Previous week
            </a>
            <a href={`/calendar?week=${addDays(monday, 7)}`} rel="nofollow" className={button}>
              Next week
            </a>
            {week && (
              <a href="/calendar" className={button}>
                This week
              </a>
            )}
            <p className="text-mute @wide:ml-auto">
              {data && `${episodes} episodes. `}Times in {offsetLabel(zone)}
            </p>
          </nav>
        </div>
      </div>
    </>
  )
}

export const CalendarView = (props: CalendarViewProps) => (
  <Providers>
    <CalendarWeek {...props} />
  </Providers>
)
