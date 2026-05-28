import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useData } from '../../context/DataContext'
import { getRiskColor } from '../../utils/formatters'

export default function RiskGroupPieChart() {
  const { metrics } = useData()
  if (!metrics) return null

  const data = [
    { name: 'High Risk', value: metrics.n_high_risk || 0 },
    { name: 'Mid Risk', value: metrics.n_mid_risk || 0 },
    { name: 'Low Risk', value: metrics.n_low_risk || 0 },
  ].filter((d) => d.value > 0)

  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="card h-full">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Risk Group Distribution</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={getRiskColor(entry.name)} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(value, name) => [
              `${value} (${((value / total) * 100).toFixed(1)}%)`,
              name,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            formatter={(value) => (
              <span className="text-[#94a3b8] text-xs">{value}</span>
            )}
          />
          <text x="50%" y="42%" textAnchor="middle" fill="#f1f5f9" className="text-2xl font-bold font-mono">
            {total}
          </text>
          <text x="50%" y="50%" textAnchor="middle" fill="#475569" className="text-xs">
            patients
          </text>
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
