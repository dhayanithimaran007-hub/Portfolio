import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportAppError } from '../../utils/reliability'

export type ErrorBoundaryVariant = 'app' | 'section' | 'webgl'

interface ErrorBoundaryProps {
  children: ReactNode
  variant?: ErrorBoundaryVariant
  sectionLabel?: string
  fallback?: ReactNode | ((reset: () => void) => ReactNode)
  onError?: (error: Error, info: ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    const { variant = 'section', sectionLabel, onError } = this.props
    const scope = sectionLabel ? `boundary:${variant}:${sectionLabel}` : `boundary:${variant}`
    reportAppError(scope, error, {
      componentStack: info.componentStack,
    })
    onError?.(error, info)
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null })
  }

  private handleHardReload = (): void => {
    if (typeof window === 'undefined') return
    try {
      const next = new URL(window.location.href)
      next.searchParams.set('__cb', String(Date.now()))
      window.location.replace(next.toString())
    } catch {
      window.location.reload()
    }
  }

  public render(): ReactNode {
    const { hasError, error } = this.state
    const { children, variant = 'section', sectionLabel, fallback } = this.props

    if (!hasError) {
      return children
    }

    if (fallback !== undefined) {
      return typeof fallback === 'function' ? fallback(this.handleReset) : fallback
    }

    if (variant === 'webgl') {
      return null
    }

    if (variant === 'section') {
      return (
        <section
          aria-label={sectionLabel ? `${sectionLabel} fallback` : 'Section recovery'}
          className="bg-[#050505] px-5 py-10 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-6xl border border-[#302044] bg-[#10091B]/75 p-6">
            <p className="font-tech text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
              SECTION RECOVERY // {sectionLabel ?? 'PORTFOLIO'}
            </p>
            <p className="mt-2 text-sm text-[#C4BCD6]">
              This section encountered an unexpected rendering error while initializing. The rest of
              the portfolio remains active.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="font-tech mt-4 inline-flex h-10 items-center border border-[#7800FF] bg-[#7800FF] px-4 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-colors hover:bg-[#B66AFF] hover:text-[#050505]"
            >
              Retry Section
            </button>
          </div>
        </section>
      )
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050505] px-5 py-12 text-[#F5F2FF]">
        <div className="w-full max-w-xl border border-[#302044] bg-[#10091B]/90 p-7 shadow-[0_24px_60px_-20px_rgba(120,0,255,0.4)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 bg-[#B66AFF]" aria-hidden="true" />
            <p className="font-tech text-xs font-medium tracking-[0.16em] uppercase text-[#B66AFF]">
              INTERFACE RECOVERY MODE // DHAYANITHI MARAN
            </p>
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-[#F5F2FF] sm:text-3xl">
            Something interrupted loading the interface.
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#C4BCD6] sm:text-[15px]">
            A temporary network drop or cached deployment mismatch prevented part of the page from
            rendering cleanly. Retry below or load the latest version.
          </p>

          {error?.message ? (
            <p className="font-tech mt-4 border-l-2 border-[#7800FF] bg-[#050505]/75 px-3 py-2 text-xs break-words text-[#D6B5FF]">
              {error.message}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="font-tech inline-flex h-11 items-center justify-center border border-[#7800FF] bg-[#7800FF] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-colors hover:bg-[#B66AFF] hover:text-[#050505]"
            >
              Retry Render
            </button>
            <button
              type="button"
              onClick={this.handleHardReload}
              className="font-tech inline-flex h-11 items-center justify-center border border-[#302044] bg-[#050505]/80 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#D6B5FF] transition-colors hover:border-[#B66AFF]"
            >
              Reload Fresh Version
            </button>
            <a
              href="mailto:dhayanithimaran.14@gmail.com"
              className="font-tech inline-flex h-11 items-center justify-center border border-[#302044] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#C4BCD6] transition-colors hover:border-[#7800FF] hover:text-[#F5F2FF]"
            >
              Contact via Email
            </a>
          </div>
        </div>
      </main>
    )
  }
}
