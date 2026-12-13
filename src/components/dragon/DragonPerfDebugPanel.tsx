import { Activity, ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type {
  AdaptiveParticleController,
  AdaptiveQualityStatus,
  AdaptiveTelemetrySnapshot,
} from './adaptiveQuality'

interface DragonPerfDebugPanelProps {
  controller: AdaptiveParticleController
  isRenderingActive: boolean
}

const STATUS_BADGE_STYLES: Record<AdaptiveQualityStatus, string> = {
  calibrating: 'border-[#B66AFF]/60 bg-[#7800FF]/20 text-[#D6B5FF]',
  optimal: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300',
  'scaling-up': 'border-[#D6B5FF]/60 bg-[#7800FF]/30 text-[#F5F2FF]',
  holding: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  'scaling-down': 'border-rose-400/55 bg-rose-500/20 text-rose-200',
  recovering: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  paused: 'border-[#302044] bg-[#0B0B12]/90 text-[#9993A8]',
}

export function DragonPerfDebugPanel({
  controller,
  isRenderingActive,
}: DragonPerfDebugPanelProps) {
  const [expanded, setExpanded] = useState(false)
  const snapBufRef = useRef<AdaptiveTelemetrySnapshot | undefined>(undefined)
  const [snapshot, setSnapshot] = useState<AdaptiveTelemetrySnapshot>(() =>
    controller.getSnapshot()
  )

  useEffect(() => {
    const refresh = () => {
      const next = controller.getSnapshot(snapBufRef.current)
      snapBufRef.current = next
      setSnapshot({ ...next })
    }

    refresh()
    const timer = window.setInterval(refresh, isRenderingActive ? 350 : 900)
    return () => window.clearInterval(timer)
  }, [controller, isRenderingActive])

  return (
    <aside
      aria-label="Adaptive particle performance monitor"
      data-ui-interactive="true"
      data-testid="dragon-perf-monitor"
      className="pointer-events-auto fixed right-3 bottom-3 z-40 max-w-[270px] sm:right-6 sm:bottom-5"
    >
      <div className="border border-[#302044] bg-[#0B0B12]/92 shadow-[0_12px_34px_-10px_rgba(120,0,255,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="font-tech flex w-full items-center justify-between gap-2.5 px-3 py-1.5 text-left text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-colors hover:text-[#D6B5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
        >
          <span className="inline-flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
            <span>{snapshot.fps.toFixed(0)} FPS</span>
            <span className="text-[#9993A8]">·</span>
            <span className="text-[#D6B5FF]">{snapshot.qualityLevel}</span>
          </span>
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-[#C4BCD6]" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-[#C4BCD6]" aria-hidden="true" />
          )}
        </button>

        {expanded ? (
          <div className="border-t border-[#302044]/85 px-3 py-2.5 text-[11px] leading-relaxed">
            <dl className="font-tech grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 tracking-[0.06em]">
              <dt className="text-[#9993A8] uppercase">Current FPS</dt>
              <dd className="text-right font-semibold text-[#F5F2FF]" data-testid="perf-fps">
                {snapshot.fps.toFixed(1)} FPS
              </dd>

              <dt className="text-[#9993A8] uppercase">Particles</dt>
              <dd className="text-right font-semibold text-[#F5F2FF]" data-testid="perf-particles">
                {snapshot.particleCount.toLocaleString()} / {snapshot.maxParticleCount.toLocaleString()}
              </dd>

              <dt className="text-[#9993A8] uppercase">Embers</dt>
              <dd className="text-right font-medium text-[#D6B5FF]">
                {snapshot.emberCount.toLocaleString()}
              </dd>

              <dt className="text-[#9993A8] uppercase">Device</dt>
              <dd className="text-right font-semibold uppercase text-[#F5F2FF]" data-testid="perf-device">
                {snapshot.deviceClass} (DPR {snapshot.dpr})
              </dd>

              <dt className="text-[#9993A8] uppercase">Quality</dt>
              <dd className="text-right font-semibold uppercase text-[#B66AFF]" data-testid="perf-quality">
                {snapshot.qualityLevel}
              </dd>

              <dt className="self-center text-[#9993A8] uppercase">Adaptive</dt>
              <dd className="text-right">
                <span
                  data-testid="perf-status"
                  className={`inline-block border px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] uppercase ${
                    STATUS_BADGE_STYLES[snapshot.status]
                  }`}
                >
                  {snapshot.status}
                </span>
              </dd>
            </dl>
          </div>
        ) : null}
      </div>
    </aside>
  )
}
