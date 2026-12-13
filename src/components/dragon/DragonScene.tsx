import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { DragonInteractionState } from '../../hooks/useDragonInteraction'
import { AdaptiveParticleController, isPerfDebugEnabled } from './adaptiveQuality'
import { getDragonQualityProfile } from './deviceQuality'
import { DragonParticles } from './DragonParticles'
import { DragonPerfDebugPanel } from './DragonPerfDebugPanel'

const DRAGON_CAMERA_CONFIG = { position: [0, 0.12, 6.25] as [number, number, number], fov: 38, near: 0.1, far: 40 }
const DRAGON_GL_CONFIG = {
  antialias: false,
  alpha: true,
  powerPreference: 'high-performance' as const,
  stencil: false,
  depth: true,
}

interface DragonSceneProps {
  interactionRef: React.RefObject<DragonInteractionState>
  isLoginOpen: boolean
  scrollProgressRef: React.RefObject<number>
  onDragonHoverChange?: (hovering: boolean) => void
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

function DragonFallback() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-[#050505]"
      aria-label="WebGL fallback view"
    >
      <div className="relative flex flex-col items-center justify-center px-6 text-center">
        <div
          className="h-56 w-56 rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(120,0,255,0.45) 0%, rgba(182,106,255,0.18) 55%, transparent 75%)',
          }}
        />
        <p className="font-tech mt-6 text-[10px] tracking-[0.26em] uppercase text-[#9993A8]">
          WEBGL RENDERER UNAVAILABLE — FALLBACK MODE ACTIVE
        </p>
      </div>
    </div>
  )
}

export function DragonScene({
  interactionRef,
  isLoginOpen,
  scrollProgressRef,
  onDragonHoverChange,
}: DragonSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const quality = useMemo(() => getDragonQualityProfile(), [])
  const [controller] = useState(() => new AdaptiveParticleController(quality))
  const showPerfDebug = useMemo(() => isPerfDebugEnabled(), [])
  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGL())
  const [isStageVisible, setIsStageVisible] = useState(true)
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  )

  useEffect(() => {
    const el = containerRef.current
    if (!el || !webglReady) return

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsStageVisible(Boolean(entry?.isIntersecting))
      },
      { rootMargin: '140px 0px' }
    )
    io.observe(el)

    const onVisChange = () => {
      setIsPageVisible(!document.hidden)
    }
    document.addEventListener('visibilitychange', onVisChange)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [webglReady])

  if (!webglReady) {
    return <DragonFallback />
  }

  const isRenderingActive = isStageVisible && isPageVisible

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 overflow-hidden bg-gradient-to-b from-[#050505] via-[#10091B]/45 to-[#050505]"
    >
      {/* Restrained obsidian & neon-purple atmospheric depth behind the dragon */}
      <div className="dragon-stage-glow pointer-events-none absolute inset-0 z-0" />

      <Canvas
        className="relative z-10 h-full w-full"
        frameloop={isRenderingActive ? 'always' : 'demand'}
        dpr={[1, quality.maxDpr]}
        camera={DRAGON_CAMERA_CONFIG}
        gl={DRAGON_GL_CONFIG}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault()
              setWebglReady(false)
            },
            { once: true }
          )
        }}
      >
        <Suspense fallback={null}>
          <DragonParticles
            interactionRef={interactionRef}
            isLoginOpen={isLoginOpen}
            scrollProgressRef={scrollProgressRef}
            controller={controller}
            isRenderingActive={isRenderingActive}
            onDragonHoverChange={onDragonHoverChange}
          />
        </Suspense>
      </Canvas>

      {showPerfDebug ? (
        <DragonPerfDebugPanel
          controller={controller}
          isRenderingActive={isRenderingActive}
        />
      ) : null}
    </div>
  )
}
