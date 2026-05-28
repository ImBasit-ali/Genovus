import createPlotlyComponent from 'react-plotly.js/factory'
import Plotly from 'plotly.js-dist-min'

const createPlot = createPlotlyComponent.default ?? createPlotlyComponent
const plotly = Plotly.default ?? Plotly

const Plot = createPlot(plotly)

export default Plot
