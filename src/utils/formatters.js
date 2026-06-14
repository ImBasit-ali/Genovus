export const formatPValue = (p) => {
  if (p == null || Number.isNaN(p)) return '—'
  if (p < 0.001) return p.toExponential(2)
  return p.toFixed(4)
}

export const formatPValueDisplay = (p) => {
  if (p == null || Number.isNaN(p)) return 'p = —'
  if (p < 0.001) {
    const [mantissa, exp] = p.toExponential(1).split('e')
    const expNum = parseInt(exp, 10)
    return `p = ${mantissa}×10${expNum < 0 ? '⁻' : ''}${Math.abs(expNum)}`
  }
  return `p = ${p.toFixed(4)}`
}

export const formatDays = (d) => `${d} days (${(d / 365).toFixed(1)} yr)`

export const formatPercent = (v) => `${(v * 100).toFixed(1)}%`

export const formatHR = (hr) => hr.toFixed(3)

export const getRiskColor = (group) =>
  ({
    'High Risk': '#ef4444',
    'Low Risk': '#22c55e',
    'Mid Risk': '#f59e0b',
  }[group] ?? '#94a3b8')

export const getCIndexRating = (ci) =>
  ci >= 0.75 ? 'Excellent' : ci >= 0.7 ? 'Good' : ci >= 0.65 ? 'Moderate' : 'Fair'

export const abbreviatePatient = (id, len = 10) =>
  id && id.length > len ? `${id.slice(0, len)}…` : id

export const normalizeGeneId = (geneId) =>
  geneId?.split('.')[0] ?? geneId

export const resolveGeneName = (geneId, geneMap) => {
  if (!geneId) return '—'
  const baseId = normalizeGeneId(geneId)
  return geneMap?.[baseId] ?? geneMap?.[geneId] ?? geneId
}
