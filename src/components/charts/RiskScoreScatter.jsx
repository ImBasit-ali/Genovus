import { useMemo } from 'react'
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ZAxis,
} from 'recharts'
import { useData } from '../../context/DataContext'
import { getRiskColor } from '../../utils/formatters'

export default function RiskScoreScatter() {
  const { riskScores } = useData()

  const { series, median } = useMemo(() => {
    if (!riskScores?.patients) return { series: {}, median: 0.5 }
    const sorted = [...riskScores.patients].sort((a, b) => a.risk_score - b.risk_score)
    const med = sorted[Math.floor(sorted.length / 2)]?.risk_score ?? 0.5
    const byGroup = {}
    sorted.forEach((p, i) => {
      if (!byGroup[p.risk_group]) byGroup[p.risk_group] = []
      byGroup[p.risk_group].push({
        index: i + 1,
        score: p.risk_score,
        group: p.risk_group,
        patient_id: p.patient_id,
        os_time: p.os_time,
      })
    })
    return { series: byGroup, median: med }
  }, [riskScores])

  if (!Object.keys(series).length) return null

  return (
    <div className="card h-full">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Risk Score by Patient Rank</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
          <XAxis
            type="number"
            dataKey="index"
            name="Rank"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={{ value: 'Patient Index (sorted)', position: 'insideBottom', offset: -10, fill: '#94a3b8' }}
          />
          <YAxis
            type="number"
            dataKey="score"
            name="Score"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            domain={[0, 1]}
          />
          <ZAxis range={[30, 30]} />
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(v) => [typeof v === 'number' ? v.toFixed(3) : v]}
            labelFormatter={(_, payload) => {
              const p = payload?.[0]?.payload
              return p ? `${p.patient_id} | ${p.group} | OS ${p.os_time}d` : ''
            }}
          />
          <ReferenceLine y={median} stroke="#94a3b8" strokeDasharray="4 4" />
          {Object.entries(series).map(([group, pts]) => (
            <Scatter key={group} name={group} data={pts} fill={getRiskColor(group)} />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
