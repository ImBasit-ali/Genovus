import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Header from './Header'
import { useData } from '../../context/DataContext'
import LoadingSpinner from '../shared/LoadingSpinner'
import { ErrorCard } from '../shared/ErrorBoundary'

export default function Layout({ children }) {
  const location = useLocation()
  const { loading, error } = useData()
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px)')
    const handler = () => {
      setMobile(mq.matches)
      if (mq.matches) setCollapsed(true)
    }
    handler()
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorCard message={error} />

  const margin = collapsed || mobile ? 'ml-16' : 'ml-60'

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <Sidebar collapsed={collapsed || mobile} onToggle={() => setCollapsed((c) => !c)} />
      <div className={`${margin} transition-all duration-300 min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1 p-8 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
