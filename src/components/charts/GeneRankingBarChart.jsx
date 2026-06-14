import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts'
import { useData } from '../../context/DataContext'
import { hrBarColor } from '../../utils/colorHelpers'
import { formatHR, resolveGeneName } from '../../utils/formatters'

export default function GeneRankingBarChart() {
  const { forestPlot, geneMap } = useData()

  const data = useMemo(() => {
    if (!forestPlot?.length) return []
    return [...forestPlot]
      .filter((g) => g.direction === 'Risk')
      .sort((a, b) => b.hazard_ratio - a.hazard_ratio)
      .slice(0, 10)
      .map((g) => ({ ...g, name: resolveGeneName(g.gene, geneMap) }))
  }, [forestPlot, geneMap])

  if (!data.length) return null

  return (
    <div className="card h-full">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Top 10 Risk Genes</h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" horizontal={false} />
          <XAxis type="number" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 'auto']} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            width={80}
          />
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(v, _, item) => [
              `HR ${formatHR(v)} [${item.payload.lower_95}–${item.payload.upper_95}], p=${item.payload.p_value}`,
              item.payload.direction,
            ]}
          />
          <ReferenceLine x={1} stroke="#94a3b8" strokeDasharray="4 4" />
          <Bar dataKey="hazard_ratio" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={hrBarColor(entry.hazard_ratio)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
