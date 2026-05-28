import { motion } from 'framer-motion'

const accentMap = {
  blue: 'text-blue-400',
  red: 'text-red-400',
  cyan: 'text-cyan-400',
  green: 'text-green-400',
}

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accentColor = 'blue',
  children,
}) {
  const iconClass = accentMap[accentColor] || 'text-blue-400'

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[#94a3b8] text-sm font-medium">{title}</span>
        {Icon && <Icon className={`w-5 h-5 ${iconClass}`} />}
      </div>
      {children || (
        <div className="text-3xl font-bold text-white font-mono">{value}</div>
      )}
      {subtitle && <div className="text-[#475569] text-xs mt-1">{subtitle}</div>}
    </motion.div>
  )
}

export function CIndexArc({ value }) {
  const pct = Math.min(100, Math.max(0, value * 100))
  const r = 36
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  return (
    <div className="flex items-center gap-4">
      <svg width="88" height="88" className="-rotate-90">
        <circle cx="44" cy="44" r={r} fill="none" stroke="#1e2d45" strokeWidth="8" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="#06b6d4"
          strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div>
        <div className="text-3xl font-bold text-white font-mono">{value.toFixed(2)}</div>
        <div className="text-[#475569] text-xs mt-1">Concordance index</div>
      </div>
    </div>
  )
}

export function PValueDisplay({ p }) {
  if (p < 0.001) {
    const exp = Math.floor(Math.log10(p))
    const mantissa = (p / 10 ** exp).toFixed(1)
    return (
      <div className="text-3xl font-bold text-white font-mono">
        p = {mantissa}×10<sup className="text-lg">{exp}</sup>
      </div>
    )
  }
  return <div className="text-3xl font-bold text-white font-mono">p = {p.toFixed(4)}</div>
}
