import { lazy, Suspense } from 'react'

import type { Row } from './stats'

// ECharts is large and only this page needs it.
const BarChart = lazy(() => import('./bar-chart'))

const LEGEND = {
  winter: 'bg-chart-winter',
  spring: 'bg-chart-spring',
  summer: 'bg-chart-summer',
  fall: 'bg-chart-fall',
  ink: 'bg-ink',
}

export type ChartView = 'charts' | 'tables'

type ChartCardProps = {
  title: string
  note: string
  /** Heading of the first table column. */
  axis: string
  rows: Row[]
  view: ChartView
  isRanked?: boolean
  className?: string
}

const cell = 'border-b border-line py-1.5 text-right font-medium tabular-nums'

function DataTable({ title, axis, rows }: Pick<ChartCardProps, 'title' | 'axis' | 'rows'>) {
  const columns = rows[0] && rows[0].parts.length > 1 ? rows[0].parts.map(({ name }) => name) : []
  return (
    <table className="w-full border-collapse text-cell">
      <caption className="sr-only">{title}</caption>
      <thead>
        <tr className="text-meta text-mute">
          {[axis, ...columns, columns.length > 0 ? 'Total' : 'Titles'].map((name) => (
            <th key={name} scope="col" className={`${cell} font-bold! first:text-left`}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, parts }) => (
          <tr key={name}>
            <th scope="row" className={`${cell} text-left`}>
              {name}
            </th>
            {columns.length > 0 &&
              parts.map((part) => (
                <td key={part.name} className={cell}>
                  {part.count}
                </td>
              ))}
            <td className={cell}>{parts.reduce((sum, { count }) => sum + count, 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** A chart, or the same numbers as a table. */
export function ChartCard({ title, note, axis, rows, view, isRanked = false, className = '' }: ChartCardProps) {
  const keys = new Map(rows.flatMap(({ parts }) => parts.map(({ name, color }) => [name, color])))
  return (
    <section className={`flex min-w-0 flex-col gap-5 rounded-control bg-card px-4 py-5 @wide:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2.5">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="text-cell text-mute">{note}</p>
        </div>
        {view === 'charts' && keys.size > 1 && (
          // Safari drops list semantics when bullets are removed, hence the explicit role.
          // oxlint-disable-next-line jsx-a11y/no-redundant-roles
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1 text-cell">
            {[...keys].map(([name, color]) => (
              <li key={name} className="flex items-center gap-2">
                <span aria-hidden="true" className={`size-3.5 rounded-sm forced-color-adjust-none ${LEGEND[color]}`} />
                {name}
              </li>
            ))}
          </ul>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="text-mute">No titles in this period.</p>
      ) : view === 'charts' ? (
        <Suspense fallback={<div style={{ height: isRanked ? rows.length * 32 : 240 }} />}>
          <BarChart title={title} rows={rows} isRanked={isRanked} />
        </Suspense>
      ) : (
        <DataTable title={title} axis={axis} rows={rows} />
      )}
    </section>
  )
}
