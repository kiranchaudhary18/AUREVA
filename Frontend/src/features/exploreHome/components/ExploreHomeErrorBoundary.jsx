import { Component } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react'

/**
 * Graceful fallback displayed when WebGL is unavailable, context is lost,
 * or an unexpected runtime error occurs inside the 3D scene.
 */
export function ExploreHomeFallback({
  title = '3D View Unavailable',
  message = 'Your browser or device does not currently support the interactive 3D room view. You can continue exploring AUREVA furniture through our curated catalog.',
  onRetry,
}) {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-cream px-6 py-20 text-center">
      <div className="max-w-md border border-charcoal/14 bg-beige/35 px-8 py-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-walnut/45 bg-cream text-deep-walnut">
          <AlertCircle className="h-5 w-5" strokeWidth={1.45} />
        </div>
        <p className="mt-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
          Aureva 3D Experience
        </p>
        <h2 className="mt-2 font-serif text-[2rem] font-normal text-charcoal">
          {title}
        </h2>
        <p className="mt-3 font-sans text-[14px] leading-relaxed text-charcoal/74">
          {message}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 cursor-pointer items-center gap-2 bg-charcoal px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Retry 3D View</span>
            </button>
          )}
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-2 border border-charcoal/25 bg-cream px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Error handled gracefully by fallback UI without leaking internal details
  }

  handleRetry = () => {
    this.setState({ hasError: false })
    this.props.onRetry?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <ExploreHomeFallback
          title="Unable to Render 3D Scene"
          message="Something interrupted the 3D viewport. Please retry or return to the homepage."
          onRetry={this.handleRetry}
        />
      )
    }
    return this.props.children
  }
}
