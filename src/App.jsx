import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import ErrorBoundary from './components/shared/ErrorBoundary'
import Layout from './components/layout/Layout'
import Overview from './pages/Overview'
import KaplanMeier from './pages/KaplanMeier'
import RiskAnalysis from './pages/RiskAnalysis'
import GeneAnalysis from './pages/GeneAnalysis'
import PatientExplorer from './pages/PatientExplorer'

export default function App() {
  return (
    <ErrorBoundary>
      <DataProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/kaplan-meier" element={<KaplanMeier />} />
              <Route path="/risk-analysis" element={<RiskAnalysis />} />
              <Route path="/gene-analysis" element={<GeneAnalysis />} />
              <Route path="/patients" element={<PatientExplorer />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </DataProvider>
    </ErrorBoundary>
  )
}
