import { useState, useMemo } from 'react'
import { useData } from '../context/DataContext'
import KMCurvePlotly from '../components/charts/KMCurvePlotly'
import AtRiskTable from '../components/charts/AtRiskTable'
import { formatPValueDisplay, formatDays, getRiskColor } from '../utils/formatters'
import Badge from '../components/shared/Badge'

export default function KaplanMeier() {
  const { kmCurves, metrics } = useData()
  const allGroups = useMemo(
    () => (kmCurves?.groups ? Object.keys(kmCurves.groups) : []),
    [kmCurves],
  )

  const [selectedGroups, setSelectedGroups] = useState(['High Risk', 'Low Risk'])
  const [showCI, setShowCI] = useState(true)
  const [showAtRisk, setShowAtRisk] = useState(false)
  const [useYears, setUseYears] = useState(false)

  const toggleGroup = (g) => {
    setSelectedGroups((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    )
  }

  const p = kmCurves?.logrank_p ?? metrics?.logrank_p ?? 1
  const significant = p < 0.05

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-6">
        <div>
          <span className="text-xs text-[#475569] block mb-2">Risk groups</span>
          <div className="flex flex-wrap gap-3">
            {allGroups.map((g) => (
              <label key={g} className="flex items-center gap-2 text-sm text-[#94a3b8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedGroups.includes(g)}
                  onChange={() => toggleGroup(g)}
                  className="rounded border-[#1e2d45]"
                />
                <span style={{ color: getRiskColor(g) }}>{g}</span>
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#94a3b8] cursor-pointer">
          <input type="checkbox" checked={showCI} onChange={(e) => setShowCI(e.target.checked)} />
          Show CI bands
        </label>
        <label className="flex items-center gap-2 text-sm text-[#94a3b8] cursor-pointer">
          <input type="checkbox" checked={showAtRisk} onChange={(e) => setShowAtRisk(e.target.checked)} />
          Show at-risk table
        </label>
        <div className="flex items-center gap-2 text-sm text-[#94a3b8]">
          X-axis:
          <button
            type="button"
            onClick={() => setUseYears(false)}
            className={`px-3 py-1 rounded ${!useYears ? 'bg-blue-500/20 text-blue-400' : 'bg-[#1a2235]'}`}
          >
            Days
          </button>
          <button
            type="button"
            onClick={() => setUseYears(true)}
            className={`px-3 py-1 rounded ${useYears ? 'bg-blue-500/20 text-blue-400' : 'bg-[#1a2235]'}`}
          >
            Years
          </button>
        </div>
      </div>

      <KMCurvePlotly
        selectedGroups={selectedGroups.length ? selectedGroups : allGroups}
        showCI={showCI}
        useYears={useYears}
      />

      <div
        className={`card border-l-4 ${significant ? 'border-green-500 bg-green-500/5' : 'border-red-500 bg-red-500/5'}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-medium text-white">Log-rank Test</h3>
            <p className="text-sm text-[#94a3b8] mt-1">
              Statistic: {metrics?.logrank_statistic?.toFixed(1) ?? '—'} · {formatPValueDisplay(p)}
            </p>
          </div>
          <p className={`text-sm ${significant ? 'text-green-400' : 'text-red-400'}`}>
            {significant
              ? '✓ Significant difference between risk groups'
              : '✗ No significant difference between risk groups'}
          </p>
        </div>
      </div>

      {showAtRisk && <AtRiskTable groups={selectedGroups.length ? selectedGroups : allGroups} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {allGroups.map((group) => {
          const g = kmCurves.groups[group]
          return (
            <div key={group} className="card border-l-4" style={{ borderLeftColor: getRiskColor(group) }}>
              <Badge group={group} />
              <p className="text-2xl font-mono font-bold text-white mt-3">
                {Math.round(g.median_survival)} days
              </p>
              <p className="text-sm text-[#94a3b8]">{formatDays(g.median_survival)}</p>
              <p className="text-xs text-[#475569] mt-2">
                {g.n_events} events / {g.n_patients} patients
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
