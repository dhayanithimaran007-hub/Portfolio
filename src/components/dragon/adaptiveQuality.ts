import type {
  DeviceClassification,
  DragonQualityProfile,
  QualityLevel,
} from './deviceQuality'

export function isPerfDebugEnabled(): boolean {
  if (import.meta.env.DEV) return true
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.get('debugPerf') === '1') return true
    return window.localStorage.getItem('dragon_perf_debug') === '1'
  } catch {
    return false
  }
}

export type AdaptiveQualityStatus =
  | 'calibrating'
  | 'optimal'
  | 'scaling-up'
  | 'holding'
  | 'scaling-down'
  | 'recovering'
  | 'paused'

export interface AdaptiveTelemetrySnapshot {
  fps: number
  particleCount: number
  targetParticleCount: number
  maxParticleCount: number
  emberCount: number
  deviceClass: DeviceClassification
  qualityLevel: QualityLevel
  status: AdaptiveQualityStatus
  effectsEnabled: boolean
  dpr: number
}

const CALIBRATION_DURATION_SEC = 1.0
const EVAL_WINDOW_SEC = 0.8
const FPS_UPGRADE_MIN = 57.5
const FPS_HOLD_MIN = 55.0
const FPS_DOWNGRADE_BELOW = 50.0
const DOWNGRADE_HYSTERESIS_MS = 3800
const HOLD_HYSTERESIS_MS = 2200
const MAX_FRAME_DT_FOR_FPS = 0.25

/**
 * Allocation-free FPS monitor & adaptive particle quality state machine with hysteresis.
 * Designed to run inside an existing R3F/requestAnimationFrame loop with zero heap churn.
 */
export class AdaptiveParticleController {
  public fps = 60
  public displayedParticles: number
  public targetParticles: number
  public displayedEmbers: number
  public targetEmbers: number
  public status: AdaptiveQualityStatus = 'calibrating'
  public qualityLevel: QualityLevel
  public effectsEnabled: boolean
  public dpr: number

  private minParticles: number
  private maxParticles: number
  private stepParticles: number
  private minEmbers: number
  private maxEmbers: number
  private deviceClass: DeviceClassification
  private allowCursorGlow: boolean
  private prefersReducedMotion: boolean

  private activeElapsedSec = 0
  private calibrationDone = false
  private windowSec = 0
  private windowFrames = 0
  private upgradeStreak = 0
  private hasDowngraded = false
  private upgradeLockUntilMs = 0
  private isPaused = false

  constructor(
    profile: DragonQualityProfile,
    allocatedMaxParticles = profile.maxParticleCount,
    allocatedMaxEmbers = profile.maxEmberCount
  ) {
    const hardMaxParticles = Math.min(profile.maxParticleCount, allocatedMaxParticles)
    const hardMaxEmbers = Math.min(profile.maxEmberCount, allocatedMaxEmbers)

    this.deviceClass = profile.deviceClass
    this.minParticles = Math.min(profile.minParticleCount, hardMaxParticles)
    this.maxParticles = hardMaxParticles
    this.stepParticles = profile.stepParticleCount
    this.minEmbers = Math.min(profile.minEmberCount, hardMaxEmbers)
    this.maxEmbers = hardMaxEmbers
    this.allowCursorGlow = profile.allowCursorGlow
    this.prefersReducedMotion = profile.prefersReducedMotion
    this.dpr = profile.maxDpr

    const startParticles = Math.max(
      this.minParticles,
      Math.min(this.maxParticles, profile.initialParticleCount)
    )
    this.displayedParticles = startParticles
    this.targetParticles = startParticles

    this.displayedEmbers = this.computeEmberTarget(startParticles)
    this.targetEmbers = this.displayedEmbers
    this.qualityLevel = this.computeQualityLevel(startParticles)
    this.effectsEnabled =
      this.allowCursorGlow && !this.prefersReducedMotion && this.qualityLevel !== 'low'
  }

  /**
   * Updates device bounds dynamically on viewport resize or orientation flip
   * without discarding the already-allocated WebGL vertex buffers.
   */
  public applyProfileBounds(
    profile: DragonQualityProfile,
    allocatedMaxParticles: number,
    allocatedMaxEmbers: number,
    currentDpr: number
  ): void {
    this.deviceClass = profile.deviceClass
    this.allowCursorGlow = profile.allowCursorGlow
    this.prefersReducedMotion = profile.prefersReducedMotion
    this.dpr = currentDpr
    this.maxParticles = Math.min(profile.maxParticleCount, allocatedMaxParticles)
    this.minParticles = Math.min(profile.minParticleCount, this.maxParticles)
    this.stepParticles = profile.stepParticleCount
    this.maxEmbers = Math.min(profile.maxEmberCount, allocatedMaxEmbers)
    this.minEmbers = Math.min(profile.minEmberCount, this.maxEmbers)

    if (this.targetParticles > this.maxParticles) {
      this.targetParticles = this.maxParticles
    } else if (this.targetParticles < this.minParticles) {
      this.targetParticles = this.minParticles
    }
    this.qualityLevel = this.computeQualityLevel(this.displayedParticles)
    this.effectsEnabled =
      this.allowCursorGlow && !this.prefersReducedMotion && this.qualityLevel !== 'low'
  }

  public setDpr(dpr: number): void {
    this.dpr = dpr
  }

  /**
   * Records a frame delta, evaluates FPS windows with hysteresis, and smoothly slews
   * displayed particle & ember counts toward target bounds.
   */
  public recordFrame(rawDeltaSec: number, nowMs: number, isRenderingActive = true): void {
    if (!isRenderingActive) {
      this.isPaused = true
      this.windowSec = 0
      this.windowFrames = 0
      this.status = 'paused'
      return
    }

    if (this.isPaused) {
      this.isPaused = false
      this.windowSec = 0
      this.windowFrames = 0
      this.status = this.calibrationDone ? this.status : 'calibrating'
      if (this.status === 'paused') {
        this.status = 'holding'
      }
      if (rawDeltaSec > MAX_FRAME_DT_FOR_FPS) {
        return
      }
    }

    // Discard outlier frame spikes (e.g. tab wake-up / DevTools pause / GC hiccup)
    if (rawDeltaSec <= 0 || rawDeltaSec > MAX_FRAME_DT_FOR_FPS) {
      this.windowSec = 0
      this.windowFrames = 0
      return
    }

    this.activeElapsedSec += rawDeltaSec
    this.windowSec += rawDeltaSec
    this.windowFrames += 1

    // Lightweight live FPS readout during calibration once >=0.35s collected
    if (!this.calibrationDone) {
      this.status = 'calibrating'
      if (this.windowSec >= 0.35 && this.activeElapsedSec < CALIBRATION_DURATION_SEC) {
        const preliminary = this.windowFrames / this.windowSec
        this.fps = Math.round(preliminary * 10) / 10
      }

      if (this.activeElapsedSec >= CALIBRATION_DURATION_SEC && this.windowSec >= 0.5) {
        const calibratedFps = this.windowFrames / this.windowSec
        this.fps = Math.round(calibratedFps * 10) / 10
        this.calibrationDone = true
        this.windowSec = 0
        this.windowFrames = 0
        this.evaluateFpsDecision(calibratedFps, nowMs)
      }
    } else if (this.windowSec >= EVAL_WINDOW_SEC) {
      const measuredFps = this.windowFrames / this.windowSec
      this.fps = Math.round((this.fps * 0.35 + measuredFps * 0.65) * 10) / 10
      this.windowSec = 0
      this.windowFrames = 0
      this.evaluateFpsDecision(this.fps, nowMs)
    }

    // Frame-by-frame smooth slew prevents visible pops or abrupt density jumps
    const diff = this.targetParticles - this.displayedParticles
    if (Math.abs(diff) <= 1) {
      this.displayedParticles = this.targetParticles
    } else {
      const slewRatePerSec = Math.max(1800, this.maxParticles * 0.16)
      const step = Math.min(Math.abs(diff), slewRatePerSec * rawDeltaSec)
      this.displayedParticles += diff > 0 ? step : -step
    }

    this.targetEmbers = this.computeEmberTarget(this.targetParticles)
    const emberDiff = this.targetEmbers - this.displayedEmbers
    if (Math.abs(emberDiff) <= 1) {
      this.displayedEmbers = this.targetEmbers
    } else {
      const emberStep = Math.min(Math.abs(emberDiff), Math.max(24, this.maxEmbers * 0.25) * rawDeltaSec)
      this.displayedEmbers += emberDiff > 0 ? emberStep : -emberStep
    }

    this.qualityLevel = this.computeQualityLevel(this.displayedParticles)
    this.effectsEnabled =
      this.allowCursorGlow && !this.prefersReducedMotion && this.qualityLevel !== 'low'
  }

  public getSnapshot(out?: AdaptiveTelemetrySnapshot): AdaptiveTelemetrySnapshot {
    const snap = out ?? {
      fps: 0,
      particleCount: 0,
      targetParticleCount: 0,
      maxParticleCount: 0,
      emberCount: 0,
      deviceClass: this.deviceClass,
      qualityLevel: this.qualityLevel,
      status: this.status,
      effectsEnabled: this.effectsEnabled,
      dpr: this.dpr,
    }
    snap.fps = this.fps
    snap.particleCount = Math.round(this.displayedParticles)
    snap.targetParticleCount = Math.round(this.targetParticles)
    snap.maxParticleCount = this.maxParticles
    snap.emberCount = Math.round(this.displayedEmbers)
    snap.deviceClass = this.deviceClass
    snap.qualityLevel = this.qualityLevel
    snap.status = this.status
    snap.effectsEnabled = this.effectsEnabled
    snap.dpr = Math.round(this.dpr * 100) / 100
    return snap
  }

  private evaluateFpsDecision(measuredFps: number, nowMs: number): void {
    // 1. Severe/moderate FPS drop below 50 -> step down gradually + lock upgrades with hysteresis
    if (measuredFps < FPS_DOWNGRADE_BELOW) {
      this.upgradeStreak = 0
      this.hasDowngraded = true
      this.upgradeLockUntilMs = nowMs + DOWNGRADE_HYSTERESIS_MS
      const scale = measuredFps < 40 ? 1.5 : 1.0
      const dropAmount = Math.round(this.stepParticles * scale)
      const next = Math.max(this.minParticles, this.targetParticles - dropAmount)
      this.status = next < this.targetParticles ? 'scaling-down' : 'holding'
      this.targetParticles = next
      return
    }

    // 2. FPS below 55 -> halt all quality increases immediately
    if (measuredFps < FPS_HOLD_MIN) {
      this.upgradeStreak = 0
      this.upgradeLockUntilMs = Math.max(this.upgradeLockUntilMs, nowMs + HOLD_HYSTERESIS_MS)
      this.status = 'holding'
      return
    }

    // 3. Deadband [55.0 .. 57.5) -> avoid constant quality switching near 60 FPS boundary
    if (measuredFps < FPS_UPGRADE_MIN) {
      this.upgradeStreak = 0
      if (this.status === 'scaling-up' || this.status === 'scaling-down') {
        this.status = 'holding'
      }
      return
    }

    // 4. FPS ~60 (>= 57.5): respect cooldown hysteresis before cautiously upgrading
    if (nowMs < this.upgradeLockUntilMs) {
      this.status = this.hasDowngraded ? 'recovering' : 'holding'
      return
    }

    this.upgradeStreak += 1
    // Require 2 stable windows after any previous drop before cautiously increasing
    const requiredStreak = this.hasDowngraded ? 2 : 1
    if (this.upgradeStreak < requiredStreak) {
      this.status = this.hasDowngraded ? 'recovering' : 'holding'
      return
    }

    if (this.targetParticles >= this.maxParticles) {
      this.status = 'optimal'
      return
    }

    const step = this.hasDowngraded
      ? Math.max(1000, Math.round(this.stepParticles * 0.65))
      : this.stepParticles
    this.targetParticles = Math.min(this.maxParticles, this.targetParticles + step)
    this.status = this.hasDowngraded ? 'recovering' : 'scaling-up'
  }

  private computeQualityLevel(particleCount: number): QualityLevel {
    const ratio = this.maxParticles > 0 ? particleCount / this.maxParticles : 1
    if (ratio < 0.44) return 'low'
    if (ratio < 0.72) return 'medium'
    if (ratio < 0.92) return 'high'
    return 'ultra'
  }

  private computeEmberTarget(particleCount: number): number {
    const span = Math.max(1, this.maxParticles - this.minParticles)
    const t = Math.max(0, Math.min(1, (particleCount - this.minParticles) / span))
    return Math.round(this.minEmbers + (this.maxEmbers - this.minEmbers) * t)
  }
}
