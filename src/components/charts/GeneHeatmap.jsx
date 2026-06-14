import { useMemo } from 'react'
import Plot from './Plot'
import { useData } from '../../context/DataContext'
import { getRiskColor, abbreviatePatient, resolveGeneName } from '../../utils/formatters'
import { darkLayout, darkConfig } from '../../utils/plotlyTheme'

export default function GeneHeatmap() {
  const { heatmap, geneMap } = useData()

  const { data, layout } = useMemo(() => {
    if (!heatmap?.values?.length) return { data: [], layout: {} }

    const xLabels = heatmap.patients.map((p) => abbreviatePatient(p, 12))
    const yLabels = heatmap.genes.map((g) => resolveGeneName(g, geneMap))

    return {
      data: [
        {
          type: 'heatmap',
          z: heatmap.values,
          x: xLabels,
          y: yLabels,
          customdata: heatmap.genes.map((g) => resolveGeneName(g, geneMap)),
          zmin: -3,
          zmax: 3,
          colorscale: [
            [0, '#22c55e'],
            [0.5, '#111827'],
            [1, '#ef4444'],
          ],
          colorbar: {
            title: 'Z-score',
            tickfont: { color: '#94a3b8' },
            titlefont: { color: '#94a3b8' },
          },
          hovertemplate: 'Gene: %{customdata}<br>Patient: %{x}<br>Z: %{z:.2f}<extra></extra>',
        },
      ],
      layout: {
        ...darkLayout,
        height: 420,
        title: { text: 'Gene Expression Heatmap (Z-scored)', font: { size: 14, color: '#94a3b8' } },
        xaxis: {
          ...darkLayout.xaxis,
          tickangle: -45,
          side: 'bottom',
        },
        yaxis: { ...darkLayout.yaxis, automargin: true },
        margin: { l: 80, r: 40, t: 80, b: 120 },
        annotations: heatmap.groups.map((g, i) => ({
          x: xLabels[i],
          y: 1.08,
          yref: 'paper',
          text: '',
          showarrow: false,
          bgcolor: getRiskColor(g),
          bordercolor: getRiskColor(g),
          width: 12,
          height: 8,
        })),
      },
    }
  }, [heatmap, geneMap])

  if (!data.length) return null

  return (
    <div className="card p-4 overflow-x-auto">
      <div className="flex gap-4 mb-2 text-xs text-[#94a3b8]">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-red-500" /> High Risk
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-green-500" /> Low Risk
        </span>
      </div>
      <Plot data={data} layout={layout} config={darkConfig} useResizeHandler style={{ width: '100%', minWidth: 600 }} />
    </div>
  )
}
