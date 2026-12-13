const resolvedImageCache = new Map<string, HTMLImageElement>()
const pendingImageCache = new Map<string, Promise<HTMLImageElement | null>>()

/**
 * Synchronous lookup for already-decoded project screenshots so repeat slots
 * and case-study switches never re-request or re-decode images.
 */
export function getCachedProjectImageSync(src: string): HTMLImageElement | null {
  return resolvedImageCache.get(src) ?? null
}

/**
 * Single-flight cached image loader using async decoding. Concurrent callers
 * requesting the same URL share one network request and one decode promise.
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

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'

    let settled = false
    const finalize = (result: HTMLImageElement | null) => {
      if (settled) return
      settled = true
      pendingImageCache.delete(src)
      if (result) {
        resolvedImageCache.set(src, result)
      }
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
