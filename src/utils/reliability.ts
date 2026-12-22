const RELOAD_STORAGE_KEY = 'dm_portfolio_chunk_reload'
const RELOAD_COOLDOWN_MS = 60_000
const RELOAD_MAX_COUNT = 1

let handlersInstalled = false

interface ReloadRecord {
  count: number
  ts: number
}

function getBuildId(): string {
  return typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev'
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message || error.name
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error)
  } catch {
    return 'Unknown application error'
  }
}

export function reportAppError(
  scope: string,
  error: unknown,
  meta?: Record<string, unknown>
): void {
  const message = extractErrorMessage(error)
  const entry = {
    scope,
    message,
    buildId: getBuildId(),
    timestamp: new Date().toISOString(),
    meta,
  }

  if (typeof window !== 'undefined' && window.__PORTFOLIO_BOOT__) {
    const list = window.__PORTFOLIO_BOOT__.errors
    list.push(entry)
    if (list.length > 30) {
      list.shift()
    }
  }

  console.error(`[Portfolio:${scope}]`, message, {
    buildId: entry.buildId,
    ...(error instanceof Error && error.stack ? { stack: error.stack } : {}),
    ...meta,
  })
}

export function isChunkLoadError(error: unknown): boolean {
  const msg = extractErrorMessage(error).toLowerCase()
  return (
    msg.includes('chunkloaderror') ||
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('unable to preload css') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk')
  )
}

function readReloadRecord(): ReloadRecord | null {
  try {
    const raw = window.sessionStorage.getItem(RELOAD_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ReloadRecord>
    if (typeof parsed.ts !== 'number' || typeof parsed.count !== 'number') return null
    return { count: parsed.count, ts: parsed.ts }
  } catch {
    return null
  }
}

/**
 * Safely recovers from outdated hashed chunk references after a new deployment by
 * issuing at most ONE cache-busted reload per 60s cooldown window. Never creates a loop.
 */
export function attemptSafeChunkReload(reason: string): boolean {
  if (typeof window === 'undefined') return false
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false
  }

  const now = Date.now()
  let ts = now
  try {
    const record = readReloadRecord()
    const isFresh = record !== null && now - record.ts <= RELOAD_COOLDOWN_MS
    const nextCount = isFresh ? record.count + 1 : 1
    if (nextCount > RELOAD_MAX_COUNT) {
      reportAppError('chunk-reload-suppressed', `Skipped reload for ${reason}; cooldown active`)
      return false
    }
    ts = isFresh ? record.ts : now
    window.sessionStorage.setItem(
      RELOAD_STORAGE_KEY,
      JSON.stringify({ count: nextCount, ts })
    )
  } catch {
    // Without working sessionStorage, allow reload only if we haven't already cache-busted this URL
    if (window.location.search.includes('__cb=')) {
      return false
    }
  }

  reportAppError('chunk-recovery-reload', `Reloading fresh deployment after: ${reason}`)
  try {
    const nextUrl = new URL(window.location.href)
    nextUrl.searchParams.set('__cb', String(now))
    window.location.replace(nextUrl.toString())
  } catch {
    window.location.reload()
  }
  return true
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/**
 * Wraps dynamic import() with transient network retries and loop-guarded stale chunk recovery.
 */
export async function importWithRecovery<T>(
  loader: () => Promise<T>,
  chunkName: string,
  retries = 2
): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await loader()
    } catch (err) {
      lastError = err
      reportAppError(`dynamic-import:${chunkName}`, err, { attempt: attempt + 1, max: retries + 1 })
      if (attempt < retries) {
        await delay(400 * (attempt + 1))
      }
    }
  }

  if (isChunkLoadError(lastError) && attemptSafeChunkReload(chunkName)) {
    // Hold momentarily while browser navigates so ErrorBoundary doesn't flash during reload
    await delay(1500)
  }
  throw lastError
}

/** Removes temporary __cb cache-bust query parameter cleanly once booted. */
export function markPortfolioMounted(): void {
  if (typeof window === 'undefined') return
  window.__PORTFOLIO_BOOT__?.markMounted?.()

  try {
    const url = new URL(window.location.href)
    if (url.searchParams.has('__cb')) {
      url.searchParams.delete('__cb')
      const cleaned = `${url.pathname}${url.search}${url.hash}`
      window.history.replaceState(null, '', cleaned || '/')
    }
  } catch {
    // Ignore history restrictions in sandboxed embeds
  }
}

/**
 * Installs global runtime/promise/Vite-preload monitors and clears any orphaned service workers
 * from historical builds so stale offline caches never trap returning visitors.
 */
export function installGlobalErrorHandlers(): () => void {
  if (typeof window === 'undefined' || handlersInstalled) return () => {}
  handlersInstalled = true

  const onVitePreloadError = (event: Event) => {
    event.preventDefault()
    const payload = (event as CustomEvent<unknown>).detail ?? 'Vite preload error'
    reportAppError('vite:preloadError', payload)
    attemptSafeChunkReload('vite:preloadError')
  }

  const onWindowError = (event: ErrorEvent) => {
    reportAppError('window.error', event.error ?? event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    })
  }

  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    reportAppError('window.unhandledrejection', event.reason)
    if (isChunkLoadError(event.reason)) {
      attemptSafeChunkReload('unhandledrejection')
    }
  }

  window.addEventListener('vite:preloadError', onVitePreloadError)
  window.addEventListener('error', onWindowError)
  window.addEventListener('unhandledrejection', onUnhandledRejection)

  if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        if (registrations.length > 0) {
          void Promise.all(registrations.map((reg) => reg.unregister()))
        }
      })
      .catch(() => {
        // Ignore in restricted browsing modes
      })
  }

  return () => {
    handlersInstalled = false
    window.removeEventListener('vite:preloadError', onVitePreloadError)
    window.removeEventListener('error', onWindowError)
    window.removeEventListener('unhandledrejection', onUnhandledRejection)
  }
}
