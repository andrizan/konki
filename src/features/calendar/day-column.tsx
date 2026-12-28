import * as m from 'motion/react-m'

import { Cover } from '@/components/ui/cover'
import { TitleLink } from '@/components/ui/title-link'
import type { Airing } from '@/lib/anilist/airing'
import { clock, formatDay, type Zone } from '@/lib/date'

import { WatchedButton } from './watched-button'
import { type Day, episodeLabel } from './week'

const EAGER_SHOWS = 3

const Show = ({ airing, zone, eager }: { airing: Airing; zone: Zone; eager: boolean }) => (
  <li className="flex flex-col gap-2">
    <div className="flex items-center gap-3 leading-tight">
      <Cover cover={airing.cover} sizes="48px" eager={eager} className="h-16.5 w-12" />
      <p>
        <span className="block text-xl font-bold tabular-nums">{clock(airing.airsAt, zone)}</span>
        <span className="text-meta text-mute">{episodeLabel(airing)}</span>
      </p>
    </div>
    <TitleLink anime={airing} className="text-cell" />
    <WatchedButton airing={airing} />
  </li>
)

type DayColumnProps = {
  day: Day
  zone: Zone
  selected: boolean
  /** True once the visitor chose this day, which is when it animates in. */
  picked: boolean
  emptyText: string
}

/** The narrow layout only shows the selected day. */
export const DayColumn = ({ day, zone, selected, picked, emptyText }: DayColumnProps) => (
  <section
    className={`rounded-control @max-wide:py-1 @wide:p-3 ${selected ? '@wide:bg-card' : 'hidden @wide:block'}`}
    aria-label={formatDay(day.key, 'dddd')}
  >
    <m.div
      key={picked ? 'picked' : 'idle'}
      initial={picked ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {day.airings.length === 0 ? (
        <p className="text-meta text-mute">{emptyText}</p>
      ) : (
        // Safari drops list semantics when bullets are removed, hence the explicit role.
        // oxlint-disable-next-line jsx-a11y/no-redundant-roles
        <ul role="list" className="flex flex-col gap-6">
          {day.airings.map((airing, index) => (
            <Show
              key={`${airing.anilistId}-${airing.airsAt}`}
              airing={airing}
              zone={zone}
              eager={selected && index < EAGER_SHOWS}
            />
          ))}
        </ul>
      )}
    </m.div>
  </section>
)
