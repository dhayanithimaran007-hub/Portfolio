/**
 * Synchronous capability check for WebGL rendering so WebGL chunks and R3F trees
 * are avoided cleanly when hardware acceleration or WebGL APIs are unavailable.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}
