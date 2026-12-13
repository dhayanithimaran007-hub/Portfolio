export type DevicePerformanceTier = 'high' | 'medium' | 'low'
export type DeviceClassification = 'desktop' | 'laptop' | 'tablet' | 'mobile'
export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra'

export interface DragonQualityProfile {
  tier: DevicePerformanceTier
  deviceClass: DeviceClassification
  isPortrait: boolean
  isTouchPrimary: boolean
  prefersReducedMotion: boolean
  /** Conservative starting particle count on initial load */
  initialParticleCount: number
  /** Pre-allocated vertex buffer upper limit so density scales with zero geometry rebuilds */
  maxParticleCount: number
  /** Minimum floor keeping dragon anatomy readable even under heavy thermal throttling */
  minParticleCount: number
  /** Smooth adaptation step size when FPS crosses thresholds */
  stepParticleCount: number
  initialEmberCount: number
  maxEmberCount: number
  minEmberCount: number
  /** Backwards-compatible alias equal to initialParticleCount */
  particleCount: number
  /** Backwards-compatible alias equal to initialEmberCount */
  emberCount: number
  maxDpr: number
  initialQualityLevel: QualityLevel
  allowCursorGlow: boolean
  isLowEndHardware: boolean
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number
}

export function classifyDeviceFromMetrics(
  width: number,
  height: number,
  isCoarsePointer: boolean
): DeviceClassification {
  const minEdge = Math.min(width, height)
  if (width < 640 || (isCoarsePointer && minEdge < 600)) {
    return 'mobile'
  }
  if (width < 1024 || (isCoarsePointer && width < 1280)) {
    return 'tablet'
  }
  if (width < 1440) {
    return 'laptop'
  }
  return 'desktop'
}

/**
 * Computes a device-aware WebGL quality profile from viewport dimensions, orientation,
 * pixel ratio, pointer capabilities, CPU core count, device memory, and motion preferences
 * (never relying solely on User-Agent strings).
 */
export function getDragonQualityProfile(
  viewportOverride?: { width: number; height: number }
): DragonQualityProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'high',
      deviceClass: 'desktop',
      isPortrait: false,
      isTouchPrimary: false,
      prefersReducedMotion: false,
      initialParticleCount: 42000,
      maxParticleCount: 64000,
      minParticleCount: 22000,
      stepParticleCount: 4500,
      initialEmberCount: 340,
      maxEmberCount: 540,
      minEmberCount: 160,
      particleCount: 42000,
      emberCount: 340,
      maxDpr: 1.75,
      initialQualityLevel: 'medium',
      allowCursorGlow: true,
      isLowEndHardware: false,
    }
  }

  const width = viewportOverride?.width ?? (window.innerWidth || 1280)
  const height = viewportOverride?.height ?? (window.innerHeight || 720)
  const isPortrait = height > width
  const nativeDpr = window.devicePixelRatio || 1
  const nav = navigator as NavigatorWithHints
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 6
  const memoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8
  const isCoarsePointer =
    window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 0
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const deviceClass = classifyDeviceFromMetrics(width, height, isCoarsePointer)
  const isLowEndHardware = cores <= 4 || memoryGb < 4

  if (deviceClass === 'mobile') {
    const ultraConstrained = cores <= 4 || memoryGb < 4 || nativeDpr >= 3
    const initialParticleCount = ultraConstrained ? 12000 : 15000
    const maxParticleCount = ultraConstrained ? 24000 : 30000
    const initialEmberCount = ultraConstrained ? 80 : 110
    const maxEmberCount = ultraConstrained ? 160 : 210

    return {
      tier: 'low',
      deviceClass,
      isPortrait,
      isTouchPrimary: true,
      prefersReducedMotion,
      initialParticleCount,
      maxParticleCount,
      minParticleCount: ultraConstrained ? 8000 : 9500,
      stepParticleCount: ultraConstrained ? 2000 : 2500,
      initialEmberCount,
      maxEmberCount,
      minEmberCount: ultraConstrained ? 40 : 60,
      particleCount: initialParticleCount,
      emberCount: initialEmberCount,
      maxDpr: Math.min(nativeDpr, ultraConstrained ? 1.15 : 1.25),
      initialQualityLevel: 'low',
      allowCursorGlow: false,
      isLowEndHardware: true,
    }
  }

  if (deviceClass === 'tablet') {
    const initialParticleCount = isLowEndHardware ? 18000 : 22000
    const maxParticleCount = isLowEndHardware ? 32000 : 40000
    const initialEmberCount = isLowEndHardware ? 150 : 185
    const maxEmberCount = isLowEndHardware ? 260 : 320

    return {
      tier: 'medium',
      deviceClass,
      isPortrait,
      isTouchPrimary: isCoarsePointer,
      prefersReducedMotion,
      initialParticleCount,
      maxParticleCount,
      minParticleCount: 12000,
      stepParticleCount: 3000,
      initialEmberCount,
      maxEmberCount,
      minEmberCount: 90,
      particleCount: initialParticleCount,
      emberCount: initialEmberCount,
      maxDpr: Math.min(nativeDpr, 1.35),
      initialQualityLevel: 'medium',
      allowCursorGlow: !isCoarsePointer,
      isLowEndHardware,
    }
  }

  if (deviceClass === 'laptop') {
    const initialParticleCount = isLowEndHardware ? 26000 : 34000
    const maxParticleCount = isLowEndHardware ? 44000 : 54000
    const initialEmberCount = isLowEndHardware ? 220 : 280
    const maxEmberCount = isLowEndHardware ? 360 : 450

    return {
      tier: isLowEndHardware ? 'medium' : 'high',
      deviceClass,
      isPortrait,
      isTouchPrimary: isCoarsePointer,
      prefersReducedMotion,
      initialParticleCount,
      maxParticleCount,
      minParticleCount: 18000,
      stepParticleCount: 4000,
      initialEmberCount,
      maxEmberCount,
      minEmberCount: 130,
      particleCount: initialParticleCount,
      emberCount: initialEmberCount,
      maxDpr: Math.min(nativeDpr, 1.5),
      initialQualityLevel: 'medium',
      allowCursorGlow: true,
      isLowEndHardware,
    }
  }

  // Desktop (>= 1440px, fine pointer)
  const initialParticleCount = isLowEndHardware ? 32000 : 42000
  const maxParticleCount = isLowEndHardware ? 50000 : 64000
  const initialEmberCount = isLowEndHardware ? 260 : 340
  const maxEmberCount = isLowEndHardware ? 420 : 540

  return {
    tier: isLowEndHardware ? 'medium' : 'high',
    deviceClass,
    isPortrait,
    isTouchPrimary: isCoarsePointer,
    prefersReducedMotion,
    initialParticleCount,
    maxParticleCount,
    minParticleCount: 22000,
    stepParticleCount: 4500,
    initialEmberCount,
    maxEmberCount,
    minEmberCount: 160,
    particleCount: initialParticleCount,
    emberCount: initialEmberCount,
    maxDpr: Math.min(nativeDpr, 1.75),
    initialQualityLevel: 'medium',
    allowCursorGlow: true,
    isLowEndHardware,
  }
}
