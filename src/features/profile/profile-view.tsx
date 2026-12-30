import { useMemo } from 'react'

import { loginAgain } from '@/components/my-list/login-again'
import { MyListProvider, useMyList } from '@/components/my-list/my-list-provider'
import { Providers } from '@/components/providers'
import { ExternalLink } from '@/components/ui/external-link'
import { LoadError, Message } from '@/components/ui/message'
import { Reveal } from '@/components/ui/reveal'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Skeleton } from '@/components/ui/skeleton'
import { content, gutter, inlineLink } from '@/components/ui/styles'
import { currentYear } from '@/lib/date'
import { setUrlParams, useUrlParams } from '@/lib/use-url-params'

import { ChartCard, type ChartView } from './chart-card'
import { PeriodTabs } from './period-tabs'
import { compare, finishYears, type Period, type Profile, profileOf } from './stats'

const VIEWS = [
  { value: 'charts', label: 'Charts' },
  { value: 'tables', label: 'Tables' },
] as const

const number = new Intl.NumberFormat('en')

function toFigures(profile: Profile, period: Period, before: Profile | null) {
  const change = (key: 'finished' | 'episodes' | 'days', digits = 0) =>
    before && period !== 'all' ? compare(profile[key], before[key], period - 1, { digits }) : ''
  return [
    { label: 'Titles finished', value: number.format(profile.finished), note: change('finished') },
    { label: 'Episodes watched', value: number.format(profile.episodes), note: change('episodes') },
    { label: 'Days watched', value: profile.days.toFixed(1), note: change('days', 1) },
    {
      label: 'Mean score',
      value: profile.mean?.toFixed(1) ?? 'None',
      note:
        before?.mean && profile.mean && period !== 'all'
          ? compare(profile.mean, before.mean, period - 1, { digits: 1, more: 'higher', fewer: 'lower' })
          : '',
    },
  ]
}

const countOf = (count: number) => `${number.format(count)} ${count === 1 ? 'title' : 'titles'}`

const undatedNote = (count: number) =>
  count > 0 ? ` ${count} without a finish month on MyAnimeList ${count === 1 ? 'is' : 'are'} not in this chart.` : ''

type ProfileViewProps = {
  /** Query string the server rendered with. */
  search: string
}

function ProfileCharts({ search }: ProfileViewProps) {
  const { userName, state, isError, reload } = useMyList()
  const params = useUrlParams(search)
  const view: ChartView = params.get('view') === 'tables' ? 'tables' : 'charts'

  const entries = useMemo(() => [...state.entries.values()], [state.entries])
  const thisYear = currentYear('device')
  const isLoaded = userName !== null
  const years = useMemo(() => (isLoaded ? finishYears(entries, thisYear) : []), [entries, isLoaded, thisYear])
  const period: Period = years.find((year) => String(year) === params.get('year')) ?? 'all'

  const profile = useMemo(() => profileOf(entries, period), [entries, period])
  const before = useMemo(
    () => (period !== 'all' && years.includes(period - 1) ? profileOf(entries, period - 1) : null),
    [entries, period, years],
  )
  const periods = useMemo(
    () => (['all', ...years] as const).map((item) => ({ period: item, finished: profileOf(entries, item).finished })),
    [entries, years],
  )

  function renderProfile() {
    if (userName === null) {
      if (state.expired) {
        return (
          <Message title="Your MyAnimeList login expired" action={loginAgain()}>
            Log in again to see your profile.
          </Message>
        )
      }
      if (isError) return <LoadError what="your profile" source="MyAnimeList" retry={reload} />
      return <Skeleton label="Loading your profile" />
    }
    if (entries.length === 0) {
      return (
        <Message title="Your list is empty" action={{ label: 'Browse this season', href: '/' }}>
          Titles you watch and finish show up here.
        </Message>
      )
    }
    const isAll = period === 'all'
    // Three in a row, or two when the status is not there to fill the row above.
    const small = isAll ? '@5xl:col-span-2' : '@5xl:col-span-3'
    const scored = profile.scoreRows.reduce((sum, { parts }) => sum + (parts[0]?.count ?? 0), 0)
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p>
            <ExternalLink
              href={`https://myanimelist.net/profile/${encodeURIComponent(userName)}`}
              className={inlineLink}
            >
              {userName}
            </ExternalLink>{' '}
            on MyAnimeList
          </p>
          <SegmentedControl
            label="View"
            options={VIEWS}
            value={view}
            onChange={(next) => setUrlParams({ view: next === 'charts' ? null : next }, 'replace')}
          />
        </div>
        <Reveal id={`${period}-${view}`}>
          <dl className="grid grid-cols-2 gap-5 pb-5 @wide:grid-cols-4">
            {toFigures(profile, period, before).map(({ label, value, note }) => (
              <div key={label} className="pt-1 pb-2">
                <dt className="text-mute">{label}</dt>
                <dd className="text-[2.75rem] leading-tight font-bold">{value}</dd>
                <dd className="text-cell text-mute empty:hidden">{note}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-5 @wide:grid-cols-2 @5xl:grid-cols-6">
            <ChartCard
              title="Titles finished"
              note={`${isAll ? 'By year, split by the season you finished them in.' : 'By month, coloured by season.'}${undatedNote(profile.undated)}`}
              axis={isAll ? 'Year' : 'Month'}
              rows={profile.finishedRows}
              view={view}
              className="col-span-full"
            />
            {/* A year only has what was finished in it, so there is nothing to split. */}
            {isAll && (
              <ChartCard
                title="Library status"
                note={`Your whole list, ${countOf(entries.length)}.`}
                axis="Status"
                rows={profile.statusRows}
                view={view}
                shape="pie"
                className="@wide:col-span-full @5xl:col-span-3"
              />
            )}
            <ChartCard
              title="Formats"
              note="Finished titles."
              axis="Format"
              rows={profile.formatRows}
              view={view}
              shape="ranked"
              className="@5xl:col-span-3"
            />
            <ChartCard
              title="Your scores"
              note={`${number.format(scored)} scored ${scored === 1 ? 'title' : 'titles'}, from 1 to 10`}
              axis="Score"
              rows={profile.scoreRows}
              view={view}
              className={small}
            />
            <ChartCard
              title="Genres"
              note="Finished titles, top 8. A title can have more than one."
              axis="Genre"
              rows={profile.genreRows}
              view={view}
              shape="ranked"
              className={small}
            />
            <ChartCard
              title="Studios"
              note="Finished titles, top 8."
              axis="Studio"
              rows={profile.studioRows}
              view={view}
              shape="ranked"
              className={small}
            />
          </div>
        </Reveal>
      </>
    )
  }

  return (
    <>
      {/* Continues the band of the page header. The overlap hides a hairline gap between the two. */}
      <div className={`-mt-px bg-band pt-8 text-on-band ${gutter}`}>
        <div className={content}>
          <PeriodTabs
            periods={periods}
            selected={period}
            thisYear={thisYear}
            onSelect={(next) => setUrlParams({ year: next === 'all' ? null : next }, 'replace')}
          />
        </div>
      </div>
      <div className={`pt-7 pb-10 ${gutter}`}>
        <div className={`${content} flex flex-col gap-5`}>{renderProfile()}</div>
      </div>
    </>
  )
}

export const ProfileView = (props: ProfileViewProps) => (
  <Providers>
    <MyListProvider>
      <ProfileCharts {...props} />
    </MyListProvider>
  </Providers>
)
