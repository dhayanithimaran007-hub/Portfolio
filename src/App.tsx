import { MotionConfig } from 'framer-motion'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { PortfolioPage } from './pages/PortfolioPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary variant="app">
        <PortfolioPage />
      </ErrorBoundary>
    </MotionConfig>
  )
}

export default App
