import { lazy, Suspense } from 'react'

import { type Part, type Row, share, totalOf } from './stats'

// ECharts is large and only this page needs it.
const BarChart = lazy(() => import('./bar-chart'))
const PieChart = lazy(() => import('./pie-chart'))

const LEGEND: Record<Part['color'], string> = {
  winter: 'bg-chart-winter',
  spring: 'bg-chart-spring',
  summer: 'bg-chart-summer',
  fall: 'bg-chart-fall',
  watching: 'bg-chart-watching',
  plan_to_watch: 'bg-chart-plan_to_watch',
  completed: 'bg-chart-completed',
  on_hold: 'bg-chart-on_hold',
  dropped: 'bg-chart-dropped',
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
  /** Ranked bars lie flat, longest first. */
  shape?: 'bars' | 'ranked' | 'pie'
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
            <td className={cell}>{totalOf({ parts })}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const Swatch = ({ color }: { color: Part['color'] }) => (
  <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-sm forced-color-adjust-none ${LEGEND[color]}`} />
)

/** The slices are hard to compare by eye, so the list next to them has every number. */
function PieWithList({ rows }: { rows: Row[] }) {
  const total = rows.reduce((sum, row) => sum + totalOf(row), 0)
  return (
    <div className="flex flex-wrap items-center gap-x-9 gap-y-5">
      <div className="size-44 shrink-0 @max-wide:mx-auto">
        <Suspense>
          <PieChart rows={rows} />
        </Suspense>
      </div>
      {/* Safari drops list semantics when bullets are removed, hence the explicit role. */}
      {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul role="list" className="max-w-md min-w-52 grow text-cell">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center gap-2.5 border-line py-1.5 not-last:border-b">
            <Swatch color={row.parts[0]?.color ?? 'ink'} />
            {row.name}
            <span className="ml-auto font-bold tabular-nums">
              {totalOf(row)}
              <span className="sr-only">{totalOf(row) === 1 ? ' title,' : ' titles,'}</span>
            </span>
            <span className="w-11 text-right text-mute tabular-nums">{share(totalOf(row), total)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A chart, or the same numbers as a table. */
export function ChartCard({ title, note, axis, rows, view, shape = 'bars', className = '' }: ChartCardProps) {
  const isRanked = shape === 'ranked'
  const keys = new Map(rows.flatMap(({ parts }) => parts.map(({ name, color }) => [name, color])))

  function renderRows() {
    if (rows.every((row) => totalOf(row) === 0)) return <p className="text-mute">No titles in this period.</p>
    if (view === 'tables') return <DataTable title={title} axis={axis} rows={rows} />
    if (shape === 'pie') return <PieWithList rows={rows} />
    return (
      <Suspense fallback={<div style={{ height: isRanked ? rows.length * 32 : 240 }} />}>
        <BarChart title={title} rows={rows} isRanked={isRanked} />
      </Suspense>
    )
  }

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
                <Swatch color={color} />
                {name}
              </li>
            ))}
          </ul>
        )}
      </div>
      {renderRows()}
    </section>
  )
}
