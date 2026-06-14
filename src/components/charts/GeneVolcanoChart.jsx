import { useMemo } from 'react'
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Label,
  ZAxis,
} from 'recharts'
import { useData } from '../../context/DataContext'
import { resolveGeneName } from '../../utils/formatters'

export default function GeneVolcanoChart() {
  const { forestPlot, geneMap } = useData()

  const { riskData, protData, topLabels } = useMemo(() => {
    if (!forestPlot?.length) return { riskData: [], protData: [], topLabels: [] }
    const risk = forestPlot.filter((g) => g.direction === 'Risk' && g.selected)
    const prot = forestPlot.filter((g) => g.direction === 'Protective' && g.selected)
    const other = forestPlot.filter((g) => !g.selected)
    const top = [...forestPlot].sort((a, b) => b.log_p - a.log_p).slice(0, 5)
    const map = (list, fill) =>
      list.map((g) => ({
        gene: resolveGeneName(g.gene, geneMap),
        geneId: g.gene,
        coef: g.coef,
        negLogP: g.log_p,
        hr: g.hazard_ratio,
        p: g.p_value,
        fill,
      }))
    return {
      riskData: map(risk, '#ef4444'),
      protData: map(prot, '#22c55e'),
      otherData: map(other, '#64748b'),
      topLabels: top,
    }
  }, [forestPlot, geneMap])

  const otherData = useMemo(() => {
    if (!forestPlot?.length) return []
    return forestPlot
      .filter((g) => !g.selected)
      .map((g) => ({
        gene: resolveGeneName(g.gene, geneMap),
        geneId: g.gene,
        coef: g.coef,
        negLogP: g.log_p,
        hr: g.hazard_ratio,
        p: g.p_value,
        fill: '#64748b',
      }))
  }, [forestPlot, geneMap])

  if (!forestPlot?.length) return null

  return (
    <div className="card h-full">
      <h3 className="text-sm font-medium text-[#94a3b8] mb-4">Gene Significance</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
          <XAxis
            type="number"
            dataKey="coef"
            stroke="#475569"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            label={{ value: 'log(HR)', position: 'insideBottom', offset: -10, fill: '#94a3b8' }}
          />
          <YAxis type="number" dataKey="negLogP" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <ZAxis range={[40, 40]} />
          <Tooltip
            contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
            formatter={(_, __, p) => [`HR ${p.payload.hr}, p=${p.payload.p}`, p.payload.gene]}
          />
          <ReferenceLine y={1.3} stroke="#475569" strokeDasharray="4 4">
            <Label value="p=0.05" fill="#475569" fontSize={10} position="right" />
          </ReferenceLine>
          <ReferenceLine x={0} stroke="#475569" strokeDasharray="4 4" />
          <Scatter data={otherData} fill="#64748b" />
          <Scatter data={protData} fill="#22c55e" />
          <Scatter data={riskData} fill="#ef4444" />
        </ScatterChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-2 mt-2">
        {topLabels.map((g) => (
          <span key={g.gene} className="text-xs text-[#475569]" title={g.gene}>
            {resolveGeneName(g.gene, geneMap)}
          </span>
        ))}
      </div>
    </div>
  )
}
