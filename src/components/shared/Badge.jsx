import { getRiskColor } from '../../utils/formatters'

export default function Badge({ group }) {
  const color = getRiskColor(group)
  const short =
    group === 'High Risk' ? 'High' : group === 'Low Risk' ? 'Low' : group === 'Mid Risk' ? 'Mid' : group

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border"
      style={{
        color,
        borderColor: `${color}40`,
        backgroundColor: `${color}15`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {short} Risk
    </span>
  )
}
