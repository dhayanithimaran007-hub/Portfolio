/// <reference types="vite/client" />

declare const __APP_BUILD_ID__: string

interface PortfolioBootErrorEntry {
  scope: string
  message: string
  timestamp: string
  buildId?: string
  meta?: Record<string, unknown>
}

interface PortfolioBootState {
  mounted: boolean
  startedAt: number
  errors: PortfolioBootErrorEntry[]
  markMounted?: () => void
}

interface Window {
  __PORTFOLIO_BOOT__?: PortfolioBootState
}
