import { useData } from '../../context/DataContext'
import { getRiskColor } from '../../utils/formatters'

const TIMEPOINTS = [
  { label: 't=0', days: 0 },
  { label: 't=1yr', days: 365 },
  { label: 't=2yr', days: 730 },
  { label: 't=5yr', days: 1825 },
  { label: 't=10yr', days: 3650 },
]

function atRiskAtTime(groupData, days) {
  if (!groupData?.timeline) return '—'
  for (let i = groupData.timeline.length - 1; i >= 0; i--) {
    if (groupData.timeline[i] <= days) return groupData.at_risk[i]
  }
  return groupData.at_risk[0]
}

export default function AtRiskTable({ groups }) {
  const { kmCurves } = useData()
  if (!kmCurves?.groups) return null

  const activeGroups = groups.filter((g) => kmCurves.groups[g])

  return (
    <div className="card mt-4">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Number at Risk</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e2d45] text-[#94a3b8]">
              <th className="text-left py-2 pr-4">Group</th>
              {TIMEPOINTS.map((t) => (
                <th key={t.label} className="text-center py-2 px-3 font-mono text-xs">
                  {t.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeGroups.map((group) => {
              const g = kmCurves.groups[group]
              const color = getRiskColor(group)
              return (
                <tr key={group} className="border-b border-[#1e2d45]/50">
                  <td className="py-3 pr-4 font-medium" style={{ color }}>
                    {group}
                  </td>
                  {TIMEPOINTS.map((t) => (
                    <td key={t.label} className="py-3 px-3 text-center font-mono text-white">
                      {atRiskAtTime(g, t.days)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
