import { useState, useMemo } from 'react'
import { Search, LayoutGrid, List, RotateCcw } from 'lucide-react'
import { useData } from '../context/DataContext'
import Badge from '../components/shared/Badge'
import { getRiskColor, formatDays, formatPercent } from '../utils/formatters'

const GROUPS = ['All', 'High Risk', 'Mid Risk', 'Low Risk']
const STATUS = ['All', 'Events', 'Censored']

export default function PatientExplorer() {
  const { riskScores, survivalTable } = useData()
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState(['All'])
  const [statusFilter, setStatusFilter] = useState('All')
  const [scoreMin, setScoreMin] = useState(0)
  const [scoreMax, setScoreMax] = useState(1)
  const [sortBy, setSortBy] = useState('risk_score')
  const [sortDir, setSortDir] = useState('desc')
  const [view, setView] = useState('grid')

  const patients = riskScores?.patients || []

  const survivalByGroup = useMemo(() => {
    const map = {}
    survivalTable?.forEach((r) => {
      if (r.checkpoint === '1-year') map[r.group] = r.survival
    })
    return map
  }, [survivalTable])

  const filtered = useMemo(() => {
    let rows = [...patients]
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter((p) => p.patient_id.toLowerCase().includes(q))
    }
    if (!groupFilter.includes('All')) {
      rows = rows.filter((p) => groupFilter.includes(p.risk_group))
    }
    if (statusFilter === 'Events') rows = rows.filter((p) => p.os_status === 1)
    if (statusFilter === 'Censored') rows = rows.filter((p) => p.os_status === 0)
    rows = rows.filter((p) => p.risk_score >= scoreMin && p.risk_score <= scoreMax)
    rows.sort((a, b) => {
      const av = a[sortBy]
      const bv = b[sortBy]
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return rows
  }, [patients, search, groupFilter, statusFilter, scoreMin, scoreMax, sortBy, sortDir])

  const stats = useMemo(() => {
    const events = filtered.filter((p) => p.os_status === 1).length
    const scores = filtered.map((p) => p.risk_score)
  return {
      events,
      censored: filtered.length - events,
      min: scores.length ? Math.min(...scores) : 0,
      max: scores.length ? Math.max(...scores) : 1,
    }
  }, [filtered])

  const reset = () => {
    setSearch('')
    setGroupFilter(['All'])
    setStatusFilter('All')
    setScoreMin(0)
    setScoreMax(1)
    setSortBy('risk_score')
    setSortDir('desc')
  }

  const toggleGroup = (g) => {
    if (g === 'All') setGroupFilter(['All'])
    else {
      setGroupFilter((prev) => {
        const next = prev.filter((x) => x !== 'All')
        if (next.includes(g)) {
          const r = next.filter((x) => x !== g)
          return r.length ? r : ['All']
        }
        return [...next, g]
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="card sticky top-0 z-20 space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
            <input
              type="text"
              placeholder="Search patient ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#1a2235] border border-[#1e2d45] rounded-lg text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#475569] block mb-1">Risk group</label>
            <div className="flex flex-wrap gap-1">
              {GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGroup(g)}
                  className={`px-2 py-1 text-xs rounded border ${
                    groupFilter.includes(g)
                      ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                      : 'border-[#1e2d45] text-[#94a3b8]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-[#475569] block mb-1">OS status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#1a2235] border border-[#1e2d45] rounded px-3 py-2 text-sm text-white"
            >
              {STATUS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px]">
            <label className="text-xs text-[#475569] block mb-1">
              Risk score: {scoreMin.toFixed(2)} – {scoreMax.toFixed(2)}
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={scoreMin}
              onChange={(e) => setScoreMin(Number(e.target.value))}
              className="w-full"
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={scoreMax}
              onChange={(e) => setScoreMax(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="text-xs text-[#475569] block mb-1">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#1a2235] border border-[#1e2d45] rounded px-3 py-2 text-sm text-white"
            >
              <option value="risk_score">Risk Score</option>
              <option value="os_time">OS Time</option>
              <option value="patient_id">Patient ID</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            className="px-3 py-2 text-sm border border-[#1e2d45] rounded-lg text-[#94a3b8] hover:bg-[#1a2235]"
          >
            {sortDir === 'asc' ? 'Asc ↑' : 'Desc ↓'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1 px-3 py-2 text-sm border border-[#1e2d45] rounded-lg text-[#94a3b8] hover:bg-[#1a2235]"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <div className="flex gap-1 ml-auto">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`p-2 rounded ${view === 'grid' ? 'bg-blue-500/20 text-blue-400' : 'text-[#475569]'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`p-2 rounded ${view === 'list' ? 'bg-blue-500/20 text-blue-400' : 'text-[#475569]'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <span className="px-3 py-1.5 rounded-full bg-[#1a2235] border border-[#1e2d45] text-xs text-[#94a3b8]">
          Showing {filtered.length} of {patients.length} patients
        </span>
        <span className="px-3 py-1.5 rounded-full bg-[#1a2235] border border-[#1e2d45] text-xs text-[#94a3b8]">
          {stats.events} Events | {stats.censored} Censored
        </span>
        <span className="px-3 py-1.5 rounded-full bg-[#1a2235] border border-[#1e2d45] text-xs font-mono text-[#94a3b8]">
          Score: {stats.min.toFixed(2)} – {stats.max.toFixed(2)}
        </span>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <PatientCard
              key={p.patient_id}
              patient={p}
              survival1yr={survivalByGroup[p.risk_group]}
            />
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[#1e2d45] text-[#94a3b8]">
              <tr>
                <th className="text-left py-3 px-4">Patient ID</th>
                <th className="text-left py-3 px-4">Risk Score</th>
                <th className="text-left py-3 px-4">Group</th>
                <th className="text-left py-3 px-4">OS Time</th>
                <th className="text-left py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr
                  key={p.patient_id}
                  className={`border-b border-[#1e2d45]/50 ${i % 2 ? 'bg-[#1a2235]/30' : ''}`}
                >
                  <td className="py-3 px-4 font-mono text-xs">{p.patient_id}</td>
                  <td className="py-3 px-4 font-mono">{p.risk_score.toFixed(3)}</td>
                  <td className="py-3 px-4">
                    <Badge group={p.risk_group} />
                  </td>
                  <td className="py-3 px-4">{formatDays(p.os_time)}</td>
                  <td className="py-3 px-4">
                    {p.os_status ? 'Deceased' : 'Alive/Censored'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function PatientCard({ patient, survival1yr }) {
  const color = getRiskColor(patient.risk_group)
  const fillPct = patient.risk_score * 100
  const barColor = patient.risk_group === 'High Risk' ? '#ef4444' : '#22c55e'

  return (
    <div
      className="card border-l-4"
      style={{ borderLeftColor: color }}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className="font-mono text-sm text-white">{patient.patient_id}</span>
        <Badge group={patient.risk_group} />
      </div>
      <div className="mb-3">
        <div className="flex justify-between text-xs text-[#94a3b8] mb-1">
          <span>Risk Score</span>
          <span className="font-mono text-white">{patient.risk_score.toFixed(2)}</span>
        </div>
        <div className="h-2 bg-[#1a2235] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${fillPct}%`, backgroundColor: barColor }}
          />
        </div>
      </div>
      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#475569]">OS Time</dt>
          <dd className="text-[#94a3b8]">{formatDays(patient.os_time)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#475569]">Status</dt>
          <dd className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: patient.os_status ? '#ef4444' : '#22c55e' }}
            />
            {patient.os_status ? 'Deceased' : 'Alive/Censored'}
          </dd>
        </div>
        {survival1yr != null && (
          <div className="flex justify-between">
            <dt className="text-[#475569]">Group KM @ 1yr</dt>
            <dd className="text-cyan-400 font-mono">{formatPercent(survival1yr)}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}
