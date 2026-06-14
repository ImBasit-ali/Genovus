import { useMemo } from 'react'
import Plot from './Plot'
import { useData } from '../../context/DataContext'
import { getRiskColor } from '../../utils/formatters'
import { formatHR, resolveGeneName } from '../../utils/formatters'
import { darkLayout, darkConfig } from '../../utils/plotlyTheme'

export default function ForestPlot() {
  const { forestPlot, geneMap } = useData()

  const { data, layout } = useMemo(() => {
    if (!forestPlot?.length) return { data: [], layout: {} }

    const top = [...forestPlot]
      .sort((a, b) => Math.abs(Math.log(b.hazard_ratio)) - Math.abs(Math.log(a.hazard_ratio)))
      .slice(0, 20)
      .reverse()

    const genes = top.map((g) => resolveGeneName(g.gene, geneMap))
    const hrs = top.map((g) => g.hazard_ratio)
    const colors = top.map((g) => (g.direction === 'Risk' ? '#ef4444' : '#22c55e'))
    const symbols = top.map((g) => (g.selected ? 'circle' : 'circle-open'))

    const errorPlus = top.map((g) => g.upper_95 - g.hazard_ratio)
    const errorMinus = top.map((g) => g.hazard_ratio - g.lower_95)

    const maxX = Math.max(...top.map((t) => t.upper_95)) * 1.2

    const annotations = top.map((g, i) => ({
      x: maxX,
      y: genes[i],
      xanchor: 'left',
      text: `${formatHR(g.hazard_ratio)}  p=${g.p_value < 0.001 ? g.p_value.toExponential(1) : g.p_value.toFixed(3)} [${g.direction}]`,
      showarrow: false,
      font: { size: 10, color: '#94a3b8' },
    }))

    return {
      data: [
        {
          type: 'scatter',
          mode: 'markers',
          x: hrs,
          y: genes,
          error_x: {
            type: 'data',
            symmetric: false,
            array: errorPlus,
            arrayminus: errorMinus,
            color: '#475569',
            thickness: 1.5,
          },
          marker: {
            color: colors,
            size: 10,
            symbol: symbols,
            line: { width: 2, color: colors },
          },
          hovertemplate:
            '<b>%{y}</b><br>HR: %{x:.3f}<br>%{customdata}<extra></extra>',
          customdata: top.map((g) => `${g.direction}, selected=${g.selected}`),
        },
      ],
      layout: {
        ...darkLayout,
        height: 500,
        title: { text: 'Cox Regression Forest Plot (Top 20 Genes)', font: { size: 14, color: '#94a3b8' } },
        xaxis: {
          ...darkLayout.xaxis,
          title: 'Hazard Ratio (95% CI)',
          type: 'log',
        },
        yaxis: { ...darkLayout.yaxis, automargin: true },
        shapes: [
          {
            type: 'line',
            x0: 1,
            x1: 1,
            y0: 0,
            y1: 1,
            xref: 'x',
            yref: 'paper',
            line: { color: 'rgba(241,245,249,0.5)', dash: 'dash', width: 1 },
          },
        ],
        margin: { l: 80, r: 200, t: 50, b: 60 },
        annotations,
      },
    }
  }, [forestPlot, geneMap])

  if (!data.length) return null

  return (
    <div className="card p-4">
      <Plot data={data} layout={layout} config={darkConfig} useResizeHandler style={{ width: '100%' }} />
    </div>
  )
}
