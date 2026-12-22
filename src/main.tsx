import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import './index.css'
import {
  installGlobalErrorHandlers,
  markPortfolioMounted,
  reportAppError,
} from './utils/reliability'

installGlobalErrorHandlers()

const rootEl = document.getElementById('root')

if (rootEl) {
  try {
    createRoot(rootEl).render(
      <StrictMode>
        <ErrorBoundary variant="app">
          <App />
        </ErrorBoundary>
      </StrictMode>
    )
    markPortfolioMounted()
  } catch (err) {
    reportAppError('root-mount', err)
  }
} else {
  reportAppError('root-missing', 'Unable to find #root container element in index.html')
}
