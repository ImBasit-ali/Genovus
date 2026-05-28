import RiskScoreDistribution from '../components/charts/RiskScoreDistribution'
import RiskScoreScatter from '../components/charts/RiskScoreScatter'
import PatientRiskTable, { RiskGroupStats } from '../components/charts/PatientRiskTable'

export default function RiskAnalysis() {
  return (
    <div className="space-y-6">
      <RiskScoreDistribution />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RiskGroupStats />
        <RiskScoreScatter />
      </div>
      <PatientRiskTable />
    </div>
  )
}
