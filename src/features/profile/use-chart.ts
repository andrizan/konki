import { TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { useEffect, useRef } from 'react'

import type { Part } from './stats'

echarts.use([TooltipComponent, SVGRenderer])

// The SVG renderer passes colours on as they are, so the charts follow the theme without drawing again.
export const color = (name: string) => `var(--color-${name})`
export const toColor = (name: Part['color']) => color(name === 'ink' ? name : `chart-${name}`)

export const countTitles = (count: number) => `${count} ${count === 1 ? 'title' : 'titles'}`

/** Names come from MyAnimeList, so they are set as text and never as HTML. */
export function line(content: string, style: string) {
  const element = document.createElement('div')
  element.textContent = content
  element.style.cssText = style
  return element
}

/** A tooltip starts with its number, followed by what it counts. */
export function toTooltip(count: number, name: string): HTMLElement {
  const tip = document.createElement('div')
  tip.append(line(countTitles(count), 'font-size:16px;font-weight:700'), line(name, ''))
  return tip
}

export const TOOLTIP = {
  confine: true,
  transitionDuration: 0,
  backgroundColor: color('ink'),
  borderWidth: 0,
  borderRadius: 10,
  padding: [10, 14],
  textStyle: { color: color('bg'), fontSize: 14 },
}

type ToOption = (width: number) => echarts.EChartsCoreOption

/** Draws a chart in the element of `hostRef`, and again when its size changes. Keep `toOption` stable between renders. */
export function useChart(toOption: ToOption) {
  const hostRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    const chart = echarts.init(host, null, { renderer: 'svg' })
    chartRef.current = chart
    const { fontFamily } = getComputedStyle(host)
    const draw = () => {
      chart.resize()
      // Movement on the site only comes from Motion.
      const option = { animation: false, textStyle: { fontFamily }, ...toOption(chart.getWidth()) }
      chart.setOption(option, { notMerge: true })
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
  }, [toOption])

  return { hostRef, chartRef }
}
