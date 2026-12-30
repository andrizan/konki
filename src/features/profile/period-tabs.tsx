import { tab } from '@/components/ui/styles'

import type { Period } from './stats'

type PeriodTabsProps = {
  /** Finished titles per period. */
  periods: { period: Period; finished: number }[]
  selected: Period
  thisYear: number
  onSelect: (period: Period) => void
}

/** Scrolls sideways when there are more years than fit. */
export const PeriodTabs = ({ periods, selected, thisYear, onSelect }: PeriodTabsProps) => (
  <fieldset className="grid min-w-0 auto-cols-[minmax(max-content,1fr)] grid-flow-col gap-1.5 overflow-x-auto pb-5 @wide:pb-0">
    <legend className="sr-only">Period</legend>
    {periods.map(({ period, finished }) => (
      <button
        key={period}
        type="button"
        aria-pressed={period === selected}
        onClick={() => onSelect(period)}
        className={`${tab} min-w-38 -outline-offset-5!`}
      >
        <span className="text-[1.75rem] leading-none font-bold tabular-nums">{finished}</span>
        <span>
          <span className="block font-bold">
            {period === 'all' ? 'All time' : period === thisYear ? 'This year' : period}
          </span>
          <span className="block text-meta">{period === thisYear ? `finished in ${period}` : 'finished'}</span>
        </span>
      </button>
    ))}
  </fieldset>
)
