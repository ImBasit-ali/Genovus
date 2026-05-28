import { getRiskColor } from './formatters'

export const riskBgClass = (group) =>
  ({
    'High Risk': 'bg-red-500/10 border-red-500/30',
    'Low Risk': 'bg-green-500/10 border-green-500/30',
    'Mid Risk': 'bg-amber-500/10 border-amber-500/30',
  }[group] ?? 'bg-slate-500/10')

export const survivalCellTint = (survival) => {
  if (survival >= 0.8) return 'bg-green-500/15 text-green-300'
  if (survival >= 0.6) return 'bg-green-500/8 text-green-200/90'
  if (survival >= 0.4) return 'bg-amber-500/10 text-amber-200'
  return 'bg-red-500/15 text-red-300'
}

export const hrBarColor = (hr) => (hr >= 1 ? '#ef4444' : '#22c55e')

export { getRiskColor }
