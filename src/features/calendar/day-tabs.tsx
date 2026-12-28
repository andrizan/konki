import { tab } from '@/components/ui/styles'
import { formatDay } from '@/lib/date'

import type { Day } from './week'

type DayTabsProps = {
  days: Day[]
  currentDay: string
  selected: string
  onSelect: (day: string) => void
}

/** Highlights a day in the wide layout and switches between days in the narrow one. */
export const DayTabs = ({ days, currentDay, selected, onSelect }: DayTabsProps) => (
  <fieldset className="grid grid-cols-7 gap-1 pb-5 @wide:gap-1.5 @wide:pb-0">
    <legend className="sr-only">Day</legend>
    {days.map(({ key }) => (
      <button
        key={key}
        type="button"
        aria-pressed={key === selected}
        aria-current={key === currentDay ? 'date' : undefined}
        onClick={() => onSelect(key)}
        className={`${tab} @max-wide:flex-col @max-wide:justify-center @max-wide:gap-0.5 @max-wide:px-0`}
      >
        <span className="text-[1.75rem] leading-none font-bold tabular-nums">{formatDay(key, 'D')}</span>
        <span className="min-w-0">
          <span className="block font-bold" aria-hidden="true">
            {formatDay(key, 'ddd')}
          </span>
          <span className="sr-only">{formatDay(key, 'dddd')}</span>
          <span className="hidden text-meta @wide:block">
            {key === currentDay ? 'Today' : formatDay(key, 'D MMM').split(' ')[1]}
          </span>
        </span>
      </button>
    ))}
  </fieldset>
)
