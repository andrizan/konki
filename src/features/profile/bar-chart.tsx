import { BarChart as Bars, type BarSeriesOption } from 'echarts/charts'
import {
  GridComponent,
  type GridComponentOption,
  TooltipComponent,
  type TooltipComponentOption,
} from 'echarts/components'
import * as echarts from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import type { Row } from './stats'

echarts.use([Bars, GridComponent, TooltipComponent, SVGRenderer])

type Option = echarts.ComposeOption<BarSeriesOption | GridComponentOption | TooltipComponentOption>

// The SVG renderer passes colours on as they are, so the charts follow the theme without drawing again.
const color = (name: string) => `var(--color-${name})`
const toColor = (name: Row['parts'][number]['color']) => color(name === 'ink' ? name : `chart-${name}`)

const NARROW = 480
const RADIUS = 4
const text = { color: color('mute'), fontSize: 13 }

const totalOf = ({ parts }: Row) => parts.reduce((sum, { count }) => sum + count, 0)

export const countTitles = (count: number) => `${count} ${count === 1 ? 'title' : 'titles'}`

/** Names come from MyAnimeList, so they are set as text and never as HTML. */
function line(content: string, style: string) {
  const element = document.createElement('div')
  element.textContent = content
  element.style.cssText = style
  return element
}

function toTooltip(row: Row): HTMLElement {
  const tip = document.createElement('div')
  tip.append(line(countTitles(totalOf(row)), 'font-size:16px;font-weight:700'), line(row.name, ''))
  if (row.parts.length > 1) {
    for (const part of row.parts.toReversed()) {
      const item = line(`${part.count} ${part.name}`, 'display:flex;align-items:center;gap:8px')
      const key = document.createElement('span')
      key.style.cssText = `width:14px;height:4px;border-radius:2px;background:${toColor(part.color)}`
      item.prepend(key)
      tip.append(item)
    }
  }
  return tip
}

function toSeries(rows: Row[], isRanked: boolean): BarSeriesOption[] {
  const totals = rows.map(totalOf)
  const peak = totals.indexOf(Math.max(...totals))
  const isStacked = rows.some(({ parts }) => parts.length > 1)
  return (rows[0]?.parts ?? []).map((_, level) => ({
    type: 'bar',
    stack: 'total',
    barMaxWidth: isRanked ? 14 : 24,
    emphasis: { disabled: true },
    data: rows.map(({ parts }, index) => {
      const part = parts[level]
      if (!part?.count) return '-'
      const isEnd = parts.slice(level + 1).every(({ count }) => count === 0)
      const radius = isRanked ? [0, RADIUS, RADIUS, 0] : [RADIUS, RADIUS, 0, 0]
      return {
        value: part.count,
        itemStyle: {
          color: toColor(part.color),
          borderRadius: isEnd ? radius : 0,
          // Drawn in the colour of the card, so stacked parts have a gap between them.
          ...(isStacked && { borderColor: color('card'), borderWidth: 1 }),
        },
        label: {
          show: isEnd && (isRanked || index === peak),
          position: isRanked ? 'right' : 'top',
          formatter: String(totals[index]),
          color: color('ink'),
          fontSize: 14,
          fontWeight: 700,
        },
      }
    }),
  }))
}

type Look = { isRanked: boolean; isNarrow: boolean; fontFamily: string }

function toOption(rows: Row[], { isRanked, isNarrow, fontFamily }: Look): Option {
  const hairline = { lineStyle: { color: color('line') } }
  const names = {
    type: 'category' as const,
    data: rows.map(({ short, tiny }) => (isNarrow ? tiny : short)),
    axisTick: { show: false },
    axisLine: { show: !isRanked, ...hairline },
    axisLabel: {
      ...text,
      interval: 0,
      ...(isRanked && { color: color('ink'), width: 120, overflow: 'break' as const }),
    },
  }
  const counts = {
    type: 'value' as const,
    minInterval: 1,
    splitNumber: 4,
    show: !isRanked,
    splitLine: hairline,
    axisLabel: text,
  }
  return {
    // Movement on the site only comes from Motion.
    animation: false,
    textStyle: { fontFamily },
    grid: {
      top: isRanked ? 0 : 24,
      right: isRanked ? 36 : 0,
      bottom: isRanked ? 0 : 6,
      left: 0,
      outerBoundsMode: 'same',
    },
    xAxis: isRanked ? counts : names,
    yAxis: isRanked ? { ...names, inverse: true } : counts,
    series: toSeries(rows, isRanked),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow', animation: false, shadowStyle: { color: color('line'), opacity: 0.45 } },
      confine: true,
      transitionDuration: 0,
      backgroundColor: color('ink'),
      borderWidth: 0,
      borderRadius: 10,
      padding: [10, 14],
      textStyle: { color: color('bg'), fontSize: 14 },
      formatter: (params) => {
        const row = rows[(Array.isArray(params) ? params[0] : params)?.dataIndex ?? 0]
        return row ? toTooltip(row) : ''
      },
    },
  }
}

type BarChartProps = {
  title: string
  rows: Row[]
  /** Horizontal bars, longest first. */
  isRanked: boolean
}

/** Bars that can also be read one by one with the arrow keys. */
export default function BarChart({ title, rows, isRanked }: BarChartProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts>(null)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    const chart = echarts.init(host, null, { renderer: 'svg' })
    chartRef.current = chart
    const { fontFamily } = getComputedStyle(host)
    const draw = () => {
      chart.resize()
      const isNarrow = chart.getWidth() < NARROW
      chart.setOption(toOption(rows, { isRanked, isNarrow, fontFamily }), { notMerge: true })
    }
    const observer = new ResizeObserver(draw)
    observer.observe(host)
    // Labels are measured while drawing, which needs the real font.
    document.fonts.addEventListener('loadingdone', draw)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', draw)
      chart.dispose()
    }
  }, [rows, isRanked])

  function show(index: number | null) {
    const chart = chartRef.current
    setActive(index)
    if (!chart) return
    if (index === null) {
      chart.dispatchAction({ type: 'hideTip' })
      return
    }
    const across = chart.convertToPixel(isRanked ? { yAxisIndex: 0 } : { xAxisIndex: 0 }, index)
    const middle = (isRanked ? chart.getWidth() : chart.getHeight()) / 2
    chart.dispatchAction({ type: 'showTip', x: isRanked ? middle : across, y: isRanked ? across : middle })
  }

  function readKey(event: KeyboardEvent) {
    const last = rows.length - 1
    const now = active ?? -1
    const targets: Record<string, number | null> = {
      ArrowRight: Math.min(last, now + 1),
      ArrowDown: Math.min(last, now + 1),
      ArrowLeft: Math.max(0, now - 1),
      ArrowUp: Math.max(0, now - 1),
      Home: 0,
      End: last,
      Escape: null,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    show(target)
  }

  const row = active === null ? undefined : rows[active]
  const parts =
    row && row.parts.length > 1 ? `: ${row.parts.map(({ name, count }) => `${name} ${count}`).join(', ')}` : ''
  return (
    // "application" hands the arrow keys to the chart instead of the screen reader.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="application"
      aria-label={`${title}, bar chart. Use the arrow keys to read each bar.`}
      tabIndex={0} // oxlint-disable-line jsx-a11y/no-noninteractive-tabindex
      onKeyDown={readKey}
      onFocus={() => show(0)}
      onBlur={() => show(null)}
      className="rounded-cover forced-colors:[--color-card:Canvas] forced-colors:[--color-ink:CanvasText] forced-colors:[--color-line:GrayText] forced-colors:[--color-mute:CanvasText]"
    >
      <div ref={hostRef} aria-hidden="true" style={{ height: isRanked ? rows.length * 32 : 240 }} />
      <output className="sr-only">{row && `${row.name}, ${countTitles(totalOf(row))}${parts}`}</output>
    </div>
  )
}
