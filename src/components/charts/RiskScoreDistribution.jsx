import { useMemo } from 'react'
import {
  ComposedChart,
  Bar,
  Line,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { useData } from '../../context/DataContext'

function gaussianSmooth(binCenters, counts) {
  const n = binCenters.length
  const density = []
  for (let i = 0; i < n; i++) {
    let sum = 0
    for (let j = 0; j < n; j++) {
      const d = binCenters[i] - binCenters[j]
      sum += counts[j] * Math.exp(-(d * d) / 0.02)
    }
    density.push(sum)
  }
  const maxD = Math.max(...density)
  const maxC = Math.max(...counts)
  return density.map((d) => (d / maxD) * maxC * 0.85)
}

export default function RiskScoreDistribution() {
  const { riskScores } = useData()

  const { chartData, median } = useMemo(() => {
    if (!riskScores?.histogram) return { chartData: [], median: 0.5 }
    const { bin_centers, counts } = riskScores.histogram
    const density = gaussianSmooth(bin_centers, counts)
    const scores = riskScores.patients?.map((p) => p.risk_score) || []
    const med =
      scores.length > 0
        ? [...scores].sort((a, b) => a - b)[Math.floor(scores.length / 2)]
        : 0.5
    const chartData = bin_centers.map((c, i) => ({
      score: c,
      count: counts[i],
      density: density[i],
      fill: c >= med ? '#ef4444' : '#22c55e',
    }))
    return { chartData, median: med }
  }, [riskScores])

  if (!chartData.length) return null

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Risk Score Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
          <XAxis
            dataKey="score"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={{ value: 'Risk Score', position: 'insideBottom', offset: -10, fill: '#94a3b8' }}
          />
          <YAxis
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={{ value: 'Patient Count', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
          />
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(v, name) => [Math.round(v), name === 'count' ? 'Count' : 'Density']}
            labelFormatter={(s) => `Score: ${Number(s).toFixed(2)}`}
          />
          <Bar dataKey="count" radius={[2, 2, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
          <Line type="monotone" dataKey="density" stroke="#06b6d4" strokeWidth={2} dot={false} />
          <ReferenceLine
            x={median}
            stroke="#94a3b8"
            strokeDasharray="4 4"
            label={{ value: 'Median Cutoff', fill: '#94a3b8', fontSize: 11, position: 'top' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
