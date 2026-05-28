import { useLocation, Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useData } from '../../context/DataContext'

const titles = {
  '/': 'Overview',
  '/kaplan-meier': 'Kaplan-Meier Analysis',
  '/risk-analysis': 'Risk Analysis',
  '/gene-analysis': 'Gene Analysis',
  '/patients': 'Patient Explorer',
}

const crumbs = {
  '/': ['Dashboard', 'Overview'],
  '/kaplan-meier': ['Dashboard', 'Kaplan-Meier'],
  '/risk-analysis': ['Dashboard', 'Risk Analysis'],
  '/gene-analysis': ['Dashboard', 'Gene Analysis'],
  '/patients': ['Dashboard', 'Patients'],
}

export default function Header() {
  const { pathname } = useLocation()
  const { metrics } = useData()
  const title = titles[pathname] || 'Dashboard'
  const trail = crumbs[pathname] || ['Dashboard']

  const updated = metrics?.generated_at
    ? new Date(metrics.generated_at).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—'

  return (
    <header className="sticky top-0 z-30 bg-[#0a0f1e]/90 backdrop-blur border-b border-[#1e2d45] px-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1 text-xs text-[#475569] mb-1">
            {trail.map((c, i) => (
              <span key={c} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="w-3 h-3" />}
                {i < trail.length - 1 ? (
                  <Link to="/" className="hover:text-[#94a3b8]">
                    {c}
                  </Link>
                ) : (
                  <span className="text-[#94a3b8]">{c}</span>
                )}
              </span>
            ))}
          </nav>
          <h1 className="text-2xl font-semibold text-white">{title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-[#475569]">Updated {updated}</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/15 text-green-400 border border-green-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Model Active
          </span>
        </div>
      </div>
    </header>
  )
}
