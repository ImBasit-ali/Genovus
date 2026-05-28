import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import Badge from '../shared/Badge'
import { getRiskColor } from '../../utils/formatters'

export default function PatientRiskTable({ defaultPageSize = 10 }) {
  const { riskScores } = useData()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('risk_score')
  const [sortDir, setSortDir] = useState('desc')

  const filtered = useMemo(() => {
    let rows = riskScores?.patients || []
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter((p) => p.patient_id.toLowerCase().includes(q))
    }
    rows = [...rows].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return rows
  }, [riskScores, search, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('desc')
    }
    setPage(1)
  }

  const SortHeader = ({ label, field }) => (
    <th
      className="text-left py-3 px-4 font-medium cursor-pointer hover:text-white select-none"
      onClick={() => toggleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  )

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h3 className="text-sm font-medium text-[#94a3b8]">Patient Risk Scores</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
          <input
            type="text"
            placeholder="Search patient ID…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="pl-9 pr-4 py-2 bg-[#1a2235] border border-[#1e2d45] rounded-lg text-sm text-white placeholder-[#475569] focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-[#1e2d45] text-[#94a3b8]">
            <tr>
              <th className="text-left py-3 px-4 font-medium">#</th>
              <th className="text-left py-3 px-4 font-medium">Patient ID</th>
              <SortHeader label="Risk Score" field="risk_score" />
              <th className="text-left py-3 px-4 font-medium">Risk Group</th>
              <SortHeader label="OS Time (days)" field="os_time" />
              <th className="text-left py-3 px-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((p, i) => (
              <tr
                key={p.patient_id}
                className="border-b border-[#1e2d45]/50 hover:bg-[#1a2235]/50"
              >
                <td className="py-3 px-4 text-[#475569] font-mono">
                  {(page - 1) * pageSize + i + 1}
                </td>
                <td className="py-3 px-4 text-white font-mono text-xs">{p.patient_id}</td>
                <td className="py-3 px-4 font-mono">{p.risk_score.toFixed(3)}</td>
                <td className="py-3 px-4">
                  <Badge group={p.risk_group} />
                </td>
                <td className="py-3 px-4 font-mono">{p.os_time}</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: p.os_status ? '#ef4444' : '#22c55e' }}
                    />
                    {p.os_status ? 'Deceased' : 'Alive/Censored'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t border-[#1e2d45]">
        <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
          Rows per page:
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
            className="bg-[#1a2235] border border-[#1e2d45] rounded px-2 py-1 text-white"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2 rounded border border-[#1e2d45] disabled:opacity-40 hover:bg-[#1a2235]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-[#94a3b8] font-mono">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2 rounded border border-[#1e2d45] disabled:opacity-40 hover:bg-[#1a2235]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function RiskGroupStats() {
  const { riskScores, kmCurves } = useData()
  if (!riskScores?.patients) return null

  const groups = ['High Risk', 'Mid Risk', 'Low Risk']
  const total = riskScores.patients.length

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const pts = riskScores.patients.filter((p) => p.risk_group === group)
        if (!pts.length) return null
        const events = pts.filter((p) => p.os_status === 1).length
        const avgScore = pts.reduce((s, p) => s + p.risk_score, 0) / pts.length
        const medianOS = kmCurves?.groups?.[group]?.median_survival

        return (
          <div
            key={group}
            className="card border-l-4"
            style={{ borderLeftColor: getRiskColor(group) }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getRiskColor(group) }}
              />
              <span className="font-medium text-white">{group}</span>
            </div>
            <p className="text-sm text-[#94a3b8]">
              {pts.length} patients ({((pts.length / total) * 100).toFixed(1)}%)
            </p>
            {medianOS != null && (
              <p className="text-sm text-[#94a3b8]">Median OS: {Math.round(medianOS)} days</p>
            )}
            <p className="text-sm text-[#94a3b8]">
              Events: {events} ({((events / pts.length) * 100).toFixed(1)}%)
            </p>
            <div className="mt-3 h-2 bg-[#1a2235] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${avgScore * 100}%`,
                  backgroundColor: getRiskColor(group),
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
