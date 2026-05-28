import ForestPlot from '../components/charts/ForestPlot'
import GeneRankingBarChart from '../components/charts/GeneRankingBarChart'
import GeneVolcanoChart from '../components/charts/GeneVolcanoChart'
import GeneHeatmap from '../components/charts/GeneHeatmap'

export default function GeneAnalysis() {
  return (
    <div className="space-y-6">
      <ForestPlot />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GeneRankingBarChart />
        <GeneVolcanoChart />
      </div>
      <GeneHeatmap />
    </div>
  )
}
