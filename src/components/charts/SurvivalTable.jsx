import { useData } from '../../context/DataContext'
import { survivalCellTint } from '../../utils/colorHelpers'
import { formatPercent } from '../../utils/formatters'

export default function SurvivalTable() {
  const { survivalTable } = useData()
  if (!survivalTable?.length) return null

  const groups = [...new Set(survivalTable.map((r) => r.group))]
  const checkpoints = ['1-year', '2-year', '5-year', '10-year']

  const lookup = {}
  survivalTable.forEach((r) => {
    lookup[`${r.group}|${r.checkpoint}`] = r.survival
  })

  return (
    <div className="card h-full">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Survival Probability by Group</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e2d45] text-[#94a3b8]">
              <th className="text-left py-2 pr-4 font-medium">Risk Group</th>
              {checkpoints.map((c) => (
                <th key={c} className="text-center py-2 px-3 font-medium capitalize">
                  {c.replace('-', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr
                key={group}
                className="border-b border-[#1e2d45]/50 hover:bg-[#1a2235]/50 transition-colors"
              >
                <td className="py-3 pr-4 text-white font-medium">{group}</td>
                {checkpoints.map((cp) => {
                  const val = lookup[`${group}|${cp}`]
                  return (
                    <td key={cp} className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-1 rounded font-mono text-xs ${survivalCellTint(val ?? 0)}`}
                      >
                        {val != null ? formatPercent(val) : '—'}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
