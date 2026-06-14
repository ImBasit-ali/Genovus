import { createContext, useContext, useEffect, useReducer } from 'react'

const DataContext = createContext(null)

const FILES = [
  'km_curves.json',
  'risk_scores.json',
  'forest_plot.json',
  'heatmap.json',
  'model_metrics.json',
  'survival_table.json',
  'gene_map.json',
]

const initialState = {
  kmCurves: null,
  riskScores: null,
  forestPlot: null,
  heatmap: null,
  metrics: null,
  survivalTable: null,
  geneMap: null,
  loading: true,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null }
    case 'SUCCESS':
      return { ...action.payload, loading: false, error: null }
    case 'ERROR':
      return { ...state, loading: false, error: action.error }
    default:
      return state
  }
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    dispatch({ type: 'LOADING' })

    Promise.all(
      FILES.map(async (filename) => {
        const res = await fetch(`/data/${filename}`)
        if (!res.ok) throw new Error(`Failed to load ${filename}`)
        return res.json()
      }),
    )
      .then(([km, risk, forest, heat, metrics, survival, geneMap]) => {
        dispatch({
          type: 'SUCCESS',
          payload: {
            kmCurves: km,
            riskScores: risk,
            forestPlot: forest,
            heatmap: heat,
            metrics,
            survivalTable: survival,
            geneMap,
            loading: false,
            error: null,
          },
        })
      })
      .catch((err) => {
        dispatch({ type: 'ERROR', error: err.message || 'Failed to load data' })
      })
  }, [])

  return <DataContext.Provider value={state}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
