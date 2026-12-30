import { PieChart as Pie, type PieSeriesOption } from 'echarts/charts'
import type { TooltipComponentOption } from 'echarts/components'
import * as echarts from 'echarts/core'
import { useCallback } from 'react'

import { type Row, share, totalOf } from './stats'
import { color, toColor, TOOLTIP, toTooltip, useChart } from './use-chart'

echarts.use([Pie])

type Option = echarts.ComposeOption<PieSeriesOption | TooltipComponentOption>

// In degrees. A single title of a long list would be thinner than the gap between two slices.
const MIN_ANGLE = 4

function toOption(rows: Row[]): Option {
  const slices = rows.filter((row) => totalOf(row) > 0)
  const total = slices.reduce((sum, row) => sum + totalOf(row), 0)
  return {
    series: {
      type: 'pie',
      radius: '100%',
      minAngle: MIN_ANGLE,
      label: { show: false },
      emphasis: { disabled: true },
      data: slices.map((row) => ({
        value: totalOf(row),
        itemStyle: {
          color: toColor(row.parts[0]?.color ?? 'ink'),
          // Drawn in the colour of the card, so there is a gap between slices.
          borderColor: color('card'),
          borderWidth: slices.length > 1 ? 2 : 0,
        },
      })),
    },
    tooltip: {
      ...TOOLTIP,
      trigger: 'item',
      formatter: (params) => {
        const row = slices[(Array.isArray(params) ? params[0] : params)?.dataIndex ?? 0]
        return row ? toTooltip(totalOf(row), `${row.name}, ${share(totalOf(row), total)}`) : ''
      },
    },
  }
}

/** Only the picture. The list next to it has the same numbers as text. */
export default function PieChart({ rows }: { rows: Row[] }) {
  const { hostRef } = useChart(useCallback(() => toOption(rows), [rows]))
  return <div ref={hostRef} aria-hidden="true" className="size-full forced-colors:[--color-card:Canvas]" />
}
