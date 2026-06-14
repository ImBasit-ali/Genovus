import { motion } from 'framer-motion'
import { Users, Activity, Target, Zap, Dna } from 'lucide-react'
import { useData } from '../context/DataContext'
import MetricCard, { CIndexArc, PValueDisplay } from '../components/shared/MetricCard'
import RiskGroupPieChart from '../components/charts/RiskGroupPieChart'
import KMCurveChart from '../components/charts/KMCurveChart'
import SurvivalTable from '../components/charts/SurvivalTable'
import { getCIndexRating, resolveGeneName } from '../utils/formatters'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

export default function Overview() {
  const { metrics, geneMap } = useData()
  if (!metrics) return null

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Total Patients"
          value={metrics.n_patients}
          subtitle="TCGA-BRCA cohort"
          icon={Users}
          accentColor="blue"
        />
        <MetricCard
          title="Total Events"
          value={metrics.n_events}
          subtitle="Overall survival events"
          icon={Activity}
          accentColor="red"
        />
        <MetricCard title="C-index" icon={Target} accentColor="cyan">
          <CIndexArc value={metrics.c_index} />
        </MetricCard>
        <MetricCard title="Log-rank p" icon={Zap} accentColor="green">
          <PValueDisplay p={metrics.logrank_p} />
        </MetricCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RiskGroupPieChart />
        <div className="lg:col-span-2 card">
          <KMCurveChart mini />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SurvivalTable />
        <div className="card">
          <h3 className="text-sm font-medium text-[#94a3b8] mb-4 flex items-center gap-2">
            <Dna className="w-4 h-4 text-cyan-400" />
            Model Information
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-[#1e2d45] pb-2">
              <dt className="text-[#94a3b8]">Algorithm</dt>
              <dd className="text-white">Cox Proportional Hazards</dd>
            </div>
            <div className="flex justify-between border-b border-[#1e2d45] pb-2">
              <dt className="text-[#94a3b8]">Genes selected</dt>
              <dd className="text-white font-mono">{metrics.n_genes_selected}</dd>
            </div>
            <div className="flex justify-between border-b border-[#1e2d45] pb-2">
              <dt className="text-[#94a3b8]">C-index rating</dt>
              <dd className="text-cyan-400">{getCIndexRating(metrics.c_index)} discrimination (&gt;0.7)</dd>
            </div>
            <div className="flex justify-between border-b border-[#1e2d45] pb-2">
              <dt className="text-[#94a3b8]">Median follow-up</dt>
              <dd className="text-white font-mono">{metrics.median_followup_days} days</dd>
            </div>
          </dl>
          <p className="text-xs text-[#475569] mt-4 mb-2">Selected genes</p>
          <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-y-auto">
            {metrics.selected_genes?.map((g) => (
              <span
                key={g}
                className="bg-[#1a2235] text-cyan-400 text-xs rounded px-2 py-1"
                title={g}
              >
                {resolveGeneName(g, geneMap)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
