import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  LineChart,
  AlertTriangle,
  FlaskConical,
  Users,
  Dna,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { motion } from 'framer-motion'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/kaplan-meier', label: 'Kaplan-Meier', icon: LineChart },
  { to: '/risk-analysis', label: 'Risk Analysis', icon: AlertTriangle },
  { to: '/gene-analysis', label: 'Gene Analysis', icon: FlaskConical },
  { to: '/patients', label: 'Patients', icon: Users },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { metrics } = useData()
  const w = collapsed ? 'w-16' : 'w-60'

  return (
    <aside
      className={`fixed left-0 top-0 h-full ${w} bg-[#111827] border-r border-[#1e2d45] z-40 flex flex-col transition-all duration-300`}
    >
      <div className={`p-4 border-b border-[#1e2d45] flex items-center gap-2 ${collapsed ? 'justify-center' : ''}`}>
        <Dna className="w-7 h-7 text-cyan-400 shrink-0" />
        {!collapsed && (
          <div>
            <div className="font-semibold text-white text-sm leading-tight">Genovus</div>
            <div className="text-[#475569] text-xs">TCGA Cox Model</div>
          </div>
        )}
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-[#1a2235] text-white border-l-2 border-blue-500'
                  : 'text-[#94a3b8] hover:bg-[#1a2235]/50 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && metrics && (
        <motion.div
          className="mx-3 mb-3 p-3 rounded-lg bg-[#1a2235] border border-[#1e2d45]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="text-xs text-[#94a3b8]">C-index</div>
          <div className="text-xl font-mono font-bold text-cyan-400">{metrics.c_index?.toFixed(2)}</div>
          <div className="text-xs text-[#475569] mt-1">n={metrics.n_patients} patients</div>
        </motion.div>
      )}

      <button
        type="button"
        onClick={onToggle}
        className="m-2 p-2 rounded-lg border border-[#1e2d45] text-[#94a3b8] hover:text-white hover:bg-[#1a2235] flex items-center justify-center"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
      </button>
    </aside>
  )
}
