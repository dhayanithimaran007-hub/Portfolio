import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { DragonInteractionState } from '../../hooks/useDragonInteraction'
import { reportAppError } from '../../utils/reliability'
import { detectWebGLSupport } from '../../utils/webglSupport'
import { AdaptiveParticleController, isPerfDebugEnabled } from './adaptiveQuality'
import { getDragonQualityProfile } from './deviceQuality'
import { DragonParticles } from './DragonParticles'
import { DragonPerfDebugPanel } from './DragonPerfDebugPanel'

const DRAGON_CAMERA_CONFIG = {
  position: [0, 0.12, 6.25] as [number, number, number],
  fov: 38,
  near: 0.1,
  far: 40,
}

const DRAGON_GL_CONFIG = {
  antialias: false,
  alpha: true,
  powerPreference: 'high-performance' as const,
  stencil: false,
  depth: true,
}

const MAX_CONTEXT_RECOVERY_ATTEMPTS = 2

interface DragonSceneProps {
  interactionRef: React.RefObject<DragonInteractionState>
  isLoginOpen: boolean
  scrollProgressRef: React.RefObject<number>
  onDragonHoverChange?: (hovering: boolean) => void
}

export function DragonFallback() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#050505] via-[#10091B]/45 to-[#050505]"
      aria-label="Ambient obsidian backdrop"
    >
      <div className="dragon-stage-glow absolute inset-0" />
      <div className="relative flex h-full w-full items-center justify-center px-6">
        <div
          className="h-64 w-64 rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(120,0,255,0.42) 0%, rgba(182,106,255,0.16) 55%, transparent 75%)',
          }}
        />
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
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const canvasCleanupRef = useRef<(() => void) | null>(null)
  const recoveryAttemptsRef = useRef(0)

  const quality = useMemo(() => getDragonQualityProfile(), [])
  const [controller] = useState(() => new AdaptiveParticleController(quality))
  const showPerfDebug = useMemo(() => isPerfDebugEnabled(), [])

  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGLSupport())
  const [contextLost, setContextLost] = useState(false)
  const [canvasKey, setCanvasKey] = useState(0)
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
      const visible = !document.hidden
      setIsPageVisible(visible)
      // Verify live WebGL context status when returning to a long-idle tab
      if (visible && glCanvasRef.current) {
        const ctx =
          glCanvasRef.current.getContext('webgl2') ?? glCanvasRef.current.getContext('webgl')
        if (ctx && ctx.isContextLost()) {
          setContextLost(true)
        }
      }
    }

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsPageVisible(!document.hidden)
        if (glCanvasRef.current) {
          const ctx =
            glCanvasRef.current.getContext('webgl2') ?? glCanvasRef.current.getContext('webgl')
          if (ctx && ctx.isContextLost()) {
            setContextLost(true)
          }
        }
      }
    }

    document.addEventListener('visibilitychange', onVisChange)
    window.addEventListener('pageshow', onPageShow)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [webglReady, canvasKey])

  // Clean up WebGL context lost / restored listeners on unmount
  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.()
      canvasCleanupRef.current = null
    }
  }, [])

  // Bounded automatic recovery if browser failed to auto-restore a lost context after wake-up
  useEffect(() => {
    if (!contextLost || !webglReady || !isStageVisible || !isPageVisible) return

    const timer = window.setTimeout(() => {
      if (recoveryAttemptsRef.current < MAX_CONTEXT_RECOVERY_ATTEMPTS && detectWebGLSupport()) {
        recoveryAttemptsRef.current += 1
        canvasCleanupRef.current?.()
        canvasCleanupRef.current = null
        setContextLost(false)
        setCanvasKey((prev) => prev + 1)
      } else {
        reportAppError(
          'webgl:dragon-fallback',
          'Switching Dragon hero to fallback after WebGL recovery limit reached'
        )
        setWebglReady(false)
      }
    }, 1400)

    return () => window.clearTimeout(timer)
  }, [contextLost, webglReady, isStageVisible, isPageVisible])

  if (!webglReady) {
    return <DragonFallback />
  }

  const isRenderingActive = isStageVisible && isPageVisible && !contextLost

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 overflow-hidden bg-gradient-to-b from-[#050505] via-[#10091B]/45 to-[#050505]"
    >
      {/* Restrained obsidian & neon-purple atmospheric depth behind the dragon */}
      <div className="dragon-stage-glow pointer-events-none absolute inset-0 z-0" />

      {contextLost ? <DragonFallback /> : null}

      <Canvas
        key={canvasKey}
        className={`relative z-10 h-full w-full transition-opacity duration-500 ${
          contextLost ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        frameloop={isRenderingActive ? 'always' : 'demand'}
        dpr={[1, quality.maxDpr]}
        camera={DRAGON_CAMERA_CONFIG}
        gl={DRAGON_GL_CONFIG}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          canvasCleanupRef.current?.()
          const dom = gl.domElement
          glCanvasRef.current = dom

          const handleContextLost = (e: Event) => {
            e.preventDefault()
            reportAppError('webgl:dragon', 'WebGL context lost on Dragon hero canvas')
            setContextLost(true)
          }

          const handleContextRestored = () => {
            recoveryAttemptsRef.current = 0
            setContextLost(false)
          }

          dom.addEventListener('webglcontextlost', handleContextLost, false)
          dom.addEventListener('webglcontextrestored', handleContextRestored, false)
          canvasCleanupRef.current = () => {
            dom.removeEventListener('webglcontextlost', handleContextLost, false)
            dom.removeEventListener('webglcontextrestored', handleContextRestored, false)
            if (glCanvasRef.current === dom) {
              glCanvasRef.current = null
            }
          }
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
