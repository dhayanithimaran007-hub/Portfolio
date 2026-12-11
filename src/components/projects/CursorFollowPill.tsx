import { useEffect, useRef } from 'react'
import { SPIRAL_PROJECTS } from './spiralConfig'

interface CursorFollowPillProps {
  hoveredProjectIndex: number | null
  pointerClientRef: React.RefObject<{ x: number; y: number }>
  visible: boolean
}

export function CursorFollowPill({
  hoveredProjectIndex,
  pointerClientRef,
  visible,
}: CursorFollowPillProps) {
  const pillRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef({ x: -200, y: -200, scale: 0.6 })
  const visibleRef = useRef(false)
  const active = Boolean(visible && hoveredProjectIndex !== null)

  useEffect(() => {
    visibleRef.current = active
  }, [active])

  useEffect(() => {
    const el = pillRef.current
    if (!el) return

    let rafId = 0
    const step = () => {
      const ptr = pointerClientRef.current
      const tgtX = ptr.x + 18
      const tgtY = ptr.y + 18
      const cur = currentRef.current
      const tgtScale = visibleRef.current ? 1 : 0.6

      if (cur.x < -100 && tgtX > -100) {
        cur.x = tgtX
        cur.y = tgtY
      } else {
        cur.x += (tgtX - cur.x) * 0.22
        cur.y += (tgtY - cur.y) * 0.22
      }
      cur.scale += (tgtScale - cur.scale) * 0.24

      el.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) scale(${cur.scale.toFixed(3)})`
      el.style.opacity = visibleRef.current ? '1' : '0'

      if (visibleRef.current || cur.scale > 0.62) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
      }
    }

    if (active || currentRef.current.scale > 0.62) {
      rafId = requestAnimationFrame(step)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [active, pointerClientRef])

  const meta =
    hoveredProjectIndex !== null
      ? SPIRAL_PROJECTS[hoveredProjectIndex] ?? SPIRAL_PROJECTS[0]
      : SPIRAL_PROJECTS[0]

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="vx-follow-pill"
      style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0) scale(0.6)' }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{
          backgroundColor: meta.dotHex,
          boxShadow: '0 0 8px rgba(120, 0, 255, 0.7)',
        }}
      />
      <span>{meta.project.displayTitle ?? meta.project.name}</span>
      <span className="font-normal text-[#D6B5FF]/70">View</span>
    </div>
  )
}
