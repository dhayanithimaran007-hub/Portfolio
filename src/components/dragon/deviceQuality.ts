export type DevicePerformanceTier = 'high' | 'medium' | 'low'

export interface DragonQualityProfile {
  tier: DevicePerformanceTier
  particleCount: number
  emberCount: number
  maxDpr: number
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number
}

/**
 * Computes an adaptive WebGL quality profile from viewport size, pointer precision,
 * CPU core count, and device memory without sacrificing visual fidelity on desktop GPUs.
 */
export function getDragonQualityProfile(): DragonQualityProfile {
  if (typeof window === 'undefined') {
    return { tier: 'high', particleCount: 60000, emberCount: 540, maxDpr: 1.75 }
  }

  const width = window.innerWidth || 1280
  const nativeDpr = window.devicePixelRatio || 1
  const nav = navigator as NavigatorWithHints
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 6
  const memoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8
  const isCoarsePointer =
    window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 0

  if (width < 640 || cores <= 3 || memoryGb < 4) {
    return {
      tier: 'low',
      particleCount: 34000,
      emberCount: 320,
      maxDpr: Math.min(nativeDpr, 1.35),
    }
  }

  if (width < 1024 || isCoarsePointer || cores <= 6) {
    return {
      tier: 'medium',
      particleCount: width < 1024 ? 42000 : 50000,
      emberCount: 420,
      maxDpr: Math.min(nativeDpr, 1.5),
    }
  }

  return {
    tier: 'high',
    particleCount: 60000,
    emberCount: 540,
    maxDpr: Math.min(nativeDpr, 1.75),
  }
}
