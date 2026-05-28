import { useMemo } from 'react'
import Plot from './Plot'
import { useData } from '../../context/DataContext'
import { getRiskColor } from '../../utils/formatters'
import { darkLayout, darkConfig } from '../../utils/plotlyTheme'

export default function KMCurvePlotly({
  selectedGroups,
  showCI,
  useYears,
  height = 450,
}) {
  const { kmCurves } = useData()

  const { data, layout } = useMemo(() => {
    if (!kmCurves?.groups) return { data: [], layout: {} }

    const traces = []
    const shapes = []

    selectedGroups.forEach((group) => {
      const g = kmCurves.groups[group]
      if (!g) return
      const color = getRiskColor(group)
      const x = g.timeline.map((t) => (useYears ? t / 365 : t))

      if (showCI) {
        traces.push({
          x: [...x, ...x.slice().reverse()],
          y: [...g.upper_ci, ...g.lower_ci.slice().reverse()],
          fill: 'toself',
          fillcolor: `${color}26`,
          line: { color: 'transparent' },
          type: 'scatter',
          mode: 'lines',
          showlegend: false,
          hoverinfo: 'skip',
        })
      }

      traces.push({
        x,
        y: g.survival,
        type: 'scatter',
        mode: 'lines',
        name: `${group} (n=${g.n_patients}, events=${g.n_events})`,
        line: { color, shape: 'hv', width: 2.5 },
        customdata: g.at_risk,
        hovertemplate:
          `<b>${group}</b><br>` +
          `Time: %{x:.1f} ${useYears ? 'yr' : 'days'}<br>` +
          'Survival: %{y:.1%}<br>' +
          'At risk: %{customdata}<extra></extra>',
      })

      if (g.median_survival != null) {
        const mx = useYears ? g.median_survival / 365 : g.median_survival
        shapes.push({
          type: 'line',
          x0: mx,
          x1: mx,
          y0: 0,
          y1: 0.5,
          line: { color, dash: 'dash', width: 1 },
        })
      }
    })

    return {
      data: traces,
      layout: {
        ...darkLayout,
        height,
        title: { text: 'Kaplan-Meier Survival Curves', font: { size: 14, color: '#94a3b8' } },
        xaxis: {
          ...darkLayout.xaxis,
          title: useYears ? 'Time (years)' : 'Time (days)',
          range: useYears ? [0, 10] : undefined,
        },
        yaxis: {
          ...darkLayout.yaxis,
          title: 'Survival Probability',
          range: [0, 1],
          tick0: 0,
          dtick: 0.2,
          tickformat: '.0%',
        },
        legend: { ...darkLayout.legend, x: 1, xanchor: 'right', y: 1 },
        shapes,
      },
    }
  }, [kmCurves, selectedGroups, showCI, useYears, height])

  if (!data.length) return null

  return (
    <div className="card p-4">
      <Plot data={data} layout={layout} config={darkConfig} useResizeHandler style={{ width: '100%' }} />
    </div>
  )
}
