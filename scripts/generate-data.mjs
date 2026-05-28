import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'public', 'data')
mkdirSync(outDir, { recursive: true })

const N = 512
const GENES = [
  'TP53', 'MKI67', 'ESR1', 'PGR', 'ERBB2', 'BRCA1', 'BRCA2', 'CDH1',
  'PIK3CA', 'GATA3', 'FOXA1', 'CCND1', 'MYC', 'PTEN', 'AURKA',
]

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const rand = seededRandom(42)

function generateKM(nPatients, nEvents, hazard) {
  const maxDays = 3650
  const steps = 101
  const timeline = []
  const survival = []
  const upper_ci = []
  const lower_ci = []
  const at_risk = []

  for (let i = 0; i < steps; i++) {
    const t = (maxDays / (steps - 1)) * i
    timeline.push(Math.round(t))
    const base = Math.exp(-hazard * (t / 365))
    const noise = 1 - (rand() * 0.02)
    const s = Math.min(1, Math.max(0, base * noise))
    survival.push(Number(s.toFixed(4)))
    upper_ci.push(Number(Math.min(1, s + 0.05 + rand() * 0.03).toFixed(4)))
    lower_ci.push(Number(Math.max(0, s - 0.05 - rand() * 0.03).toFixed(4)))
    at_risk.push(Math.max(0, Math.round(nPatients * s)))
  }

  let median = maxDays
  for (let i = 0; i < survival.length; i++) {
    if (survival[i] <= 0.5) {
      median = timeline[i]
      break
    }
  }

  return { timeline, survival, upper_ci, lower_ci, at_risk, n_patients: nPatients, n_events: nEvents, median_survival: median }
}

const km_curves = {
  logrank_p: 0.000021,
  groups: {
    'High Risk': generateKM(256, 120, 0.42),
    'Low Risk': generateKM(256, 60, 0.18),
  },
}
writeFileSync(join(outDir, 'km_curves.json'), JSON.stringify(km_curves, null, 2))

const patients = []
const scores = []
for (let i = 0; i < N; i++) {
  const score = rand()
  scores.push(score)
  const risk_group = score >= 0.5 ? 'High Risk' : 'Low Risk'
  const os_time = Math.round(180 + rand() * 3200)
  const os_status = risk_group === 'High Risk' ? (rand() > 0.35 ? 1 : 0) : rand() > 0.65 ? 1 : 0
  patients.push({
    patient_id: `TCGA-A1-${String(i).padStart(4, '0')}`,
    risk_score: Number(score.toFixed(4)),
    risk_group,
    os_time,
    os_status,
  })
}
patients.sort((a, b) => b.risk_score - a.risk_score)

const binCount = 30
const bins = Array(binCount).fill(0)
const binCenters = []
for (let i = 0; i < binCount; i++) {
  binCenters.push(Number(((i + 0.5) / binCount).toFixed(4)))
}
scores.forEach((s) => {
  const idx = Math.min(binCount - 1, Math.floor(s * binCount))
  bins[idx]++
})
writeFileSync(
  join(outDir, 'risk_scores.json'),
  JSON.stringify({ patients, histogram: { bin_centers: binCenters, counts: bins } }, null, 2),
)

const forest_plot = GENES.map((gene, i) => {
  const coef = (rand() - 0.45) * 1.2
  const hr = Math.exp(coef)
  const se = 0.08 + rand() * 0.15
  const lower = Math.exp(coef - 1.96 * se)
  const upper = Math.exp(coef + 1.96 * se)
  const p = Math.max(1e-6, Math.min(0.5, Math.exp(-Math.abs(coef) * (3 + rand() * 5))))
  return {
    gene,
    hazard_ratio: Number(hr.toFixed(3)),
    lower_95: Number(lower.toFixed(3)),
    upper_95: Number(upper.toFixed(3)),
    p_value: Number(p.toFixed(6)),
    log_p: Number((-Math.log10(p)).toFixed(2)),
    coef: Number(coef.toFixed(3)),
    direction: coef > 0 ? 'Risk' : 'Protective',
    selected: i < 15,
  }
}).sort((a, b) => b.log_p - a.log_p)

writeFileSync(join(outDir, 'forest_plot.json'), JSON.stringify(forest_plot, null, 2))

const heatmapPatients = patients.slice(0, 48).map((p) => p.patient_id)
const heatmapGroups = patients.slice(0, 48).map((p) => p.risk_group)
const values = GENES.map(() =>
  heatmapPatients.map(() => Number((rand() * 6 - 3).toFixed(2))),
)
writeFileSync(
  join(outDir, 'heatmap.json'),
  JSON.stringify({
    genes: GENES,
    patients: heatmapPatients,
    values,
    groups: heatmapGroups,
  }, null, 2),
)

const model_metrics = {
  c_index: 0.71,
  logrank_p: 0.00002,
  n_patients: N,
  n_events: 180,
  n_high_risk: 256,
  n_low_risk: 256,
  n_mid_risk: 0,
  median_followup_days: 1095,
  n_genes_selected: 15,
  selected_genes: GENES,
  generated_at: '2026-05-26T10:00:00',
  logrank_statistic: 18.4,
}
writeFileSync(join(outDir, 'model_metrics.json'), JSON.stringify(model_metrics, null, 2))

const checkpoints = [
  { label: '1-year', days: 365 },
  { label: '2-year', days: 730 },
  { label: '5-year', days: 1825 },
  { label: '10-year', days: 3650 },
]
const survival_table = []
;['High Risk', 'Low Risk'].forEach((group) => {
  const km = km_curves.groups[group]
  checkpoints.forEach(({ label, days }) => {
    let surv = 1
    for (let i = 0; i < km.timeline.length; i++) {
      if (km.timeline[i] >= days) {
        surv = km.survival[i]
        break
      }
    }
    survival_table.push({
      group,
      checkpoint: label,
      days,
      survival: surv,
      n_patients: km.n_patients,
    })
  })
})
writeFileSync(join(outDir, 'survival_table.json'), JSON.stringify(survival_table, null, 2))

console.log('Generated 6 JSON files in public/data/')
