import { Link } from 'react-router-dom'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useData } from '../../context/DataContext'
import { getRiskColor, formatPValueDisplay } from '../../utils/formatters'

function mergeKMData(groups) {
  const keys = Object.keys(groups)
  if (!keys.length) return []
  const maxLen = Math.max(...keys.map((k) => groups[k].timeline.length))
  const rows = []
  for (let i = 0; i < maxLen; i++) {
    const row = {}
    keys.forEach((k) => {
      const g = groups[k]
      if (g.timeline[i] != null) {
        row.time = g.timeline[i] / 365
        row[k] = g.survival[i]
      }
    })
    if (row.time != null) rows.push(row)
  }
  return rows
}

export default function KMCurveChart({ mini = false, height = 450 }) {
  const { kmCurves } = useData()
  if (!kmCurves?.groups) return null

  const data = mergeKMData(kmCurves.groups)
  const groups = Object.keys(kmCurves.groups)

  return (
    <div className={mini ? '' : 'card'}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[#94a3b8]">
          {mini ? 'Kaplan-Meier Preview' : 'Survival Curves'}
        </h3>
        {mini && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#475569] font-mono">
              {formatPValueDisplay(kmCurves.logrank_p)}
            </span>
            <Link to="/kaplan-meier" className="text-xs text-blue-400 hover:text-blue-300">
              View Full →
            </Link>
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height={mini ? 220 : height}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
          <XAxis
            dataKey="time"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={
              mini
                ? { value: 'Years', position: 'insideBottom', offset: -5, fill: '#94a3b8' }
                : undefined
            }
            domain={[0, 10]}
          />
          <YAxis
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            domain={[0, 1]}
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          />
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(v) => [`${(v * 100).toFixed(1)}%`, 'Survival']}
            labelFormatter={(t) => `${Number(t).toFixed(1)} years`}
          />
          {!mini && <Legend />}
          {groups.map((g) => (
            <Line
              key={g}
              type="stepAfter"
              dataKey={g}
              stroke={getRiskColor(g)}
              strokeWidth={2}
              dot={false}
              name={g}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export { mergeKMData }
