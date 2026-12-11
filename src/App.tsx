import { MotionConfig } from 'framer-motion'
import { PortfolioPage } from './pages/PortfolioPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioPage />
    </MotionConfig>
  )
}

export default App
