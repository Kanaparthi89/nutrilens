import { Component, ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // In production this would report to an error tracking service
    console.error('NutriLens crashed:', error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-surface-dark p-6">
          <div className="max-w-md w-full text-center flex flex-col items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
              <Icon name="warning" size={28} className="text-red-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                Something went wrong
              </h1>
              <p className="text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
                An unexpected error occurred while rendering this page. Your saved data
                (favorites, meal plans) is safe in your browser.
              </p>
            </div>
            <button onClick={this.handleReset} className="btn-primary">
              <Icon name="refresh" size={15} />
              Reload app
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
