import { Component } from 'react'
import { AlertCircle } from 'lucide-react'

/**
 * Last line of defence. Without this a single unexpected render error leaves
 * the user staring at a white screen with their data apparently gone, and no
 * way to recover short of clearing site data by hand.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('HousePay crashed', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-white rounded-sheet p-8 max-w-sm w-full text-center shadow-card border border-gray-100">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="text-red-500" size={28} aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h1>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            HousePay hit an unexpected error. Your saved data is still on this device.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full bg-gray-900 text-white font-semibold py-3 rounded-xl transition-colors hover:bg-gray-800 focus-ring"
          >
            Reload HousePay
          </button>
        </div>
      </div>
    )
  }
}
