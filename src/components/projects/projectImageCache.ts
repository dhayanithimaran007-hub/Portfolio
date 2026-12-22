import { reportAppError } from '../../utils/reliability'

const resolvedImageCache = new Map<string, HTMLImageElement>()
const pendingImageCache = new Map<string, Promise<HTMLImageElement | null>>()

/**
 * Synchronous lookup for already-decoded project screenshots so repeat slots
 * and case-study switches never re-request or re-decode images.
 */
export function getCachedProjectImageSync(src: string): HTMLImageElement | null {
  return resolvedImageCache.get(src) ?? null
}

function loadOnce(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'

    let settled = false
    const finalize = (result: HTMLImageElement | null) => {
      if (settled) return
      settled = true
      resolve(result)
    }

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finalize(img))
          .catch(() => finalize(img.naturalWidth > 0 ? img : null))
      } else {
        finalize(img)
      }
    }

    img.onerror = () => {
      finalize(null)
    }

    img.src = src
  })
}

/**
 * Single-flight cached image loader using async decoding with single transient retry.
 * Concurrent callers requesting the same URL share one network request and one decode promise.
 */
export function loadCachedProjectImage(src: string): Promise<HTMLImageElement | null> {
  const existing = resolvedImageCache.get(src)
  if (existing) {
    return Promise.resolve(existing)
  }

  const pending = pendingImageCache.get(src)
  if (pending) {
    return pending
  }

  const promise = (async () => {
    let loaded = await loadOnce(src)
    if (!loaded && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      await new Promise((r) => window.setTimeout(r, 450))
      loaded = await loadOnce(src)
    }

    pendingImageCache.delete(src)
    if (loaded) {
      resolvedImageCache.set(src, loaded)
      return loaded
    }

    reportAppError('project-image-cache', `Failed to load cached project texture image: ${src}`)
    return null
  })()

  pendingImageCache.set(src, promise)
  return promise
}

/**
 * Warms the browser + in-memory cache in the background without blocking startup.
 */
export function preloadProjectImage(src: string): void {
  if (resolvedImageCache.has(src) || pendingImageCache.has(src)) return
  void loadCachedProjectImage(src)
}

export function getImageCacheStats(): { cachedCount: number; pendingCount: number } {
  return {
    cachedCount: resolvedImageCache.size,
    pendingCount: pendingImageCache.size,
  }
}
