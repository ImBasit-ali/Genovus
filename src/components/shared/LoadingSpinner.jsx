import { motion } from 'framer-motion'
import { Dna } from 'lucide-react'

export default function LoadingSpinner() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#0a0f1e] z-50">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <Dna className="w-12 h-12 text-cyan-400" />
      </motion.div>
      <p className="mt-4 text-[#94a3b8] text-sm">Loading analysis data…</p>
    </div>
  )
}
