import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card max-w-lg mx-auto mt-20 text-center">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-white mb-2">Something went wrong</h2>
          <p className="text-[#94a3b8] text-sm">{this.state.error?.message}</p>
        </div>
      )
    }
    return this.props.children
  }
}

export function ErrorCard({ message }) {
  return (
    <div className="card max-w-lg mx-auto mt-20 text-center border-red-500/30">
      <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
      <h2 className="text-lg font-semibold text-white mb-2">Failed to load data</h2>
      <p className="text-[#94a3b8] text-sm">{message}</p>
      <p className="text-[#475569] text-xs mt-2">Ensure JSON files exist in public/data/</p>
    </div>
  )
}
