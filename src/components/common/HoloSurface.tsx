import { useEffect, useRef, type ReactNode } from 'react'

type SurfaceVariant = 'plane' | 'chamfer' | 'open'

interface HoloSurfaceProps {
  children: ReactNode
  variant?: SurfaceVariant
  depth?: boolean
  interactive?: boolean
  className?: string
  as?: 'div' | 'article' | 'section'
}

const VARIANT_CLASSES: Record<SurfaceVariant, string> = {
  plane: 'holo-plane holo-reticle',
  chamfer: 'holo-chamfer',
  open: 'holo-reticle',
}

/**
 * Reusable interactive holographic layer with GPU-driven pointer spotlight & optional subtle 3D depth tilt.
 * Coalesces style writes into rAF and caches bounding rect on pointerenter to prevent layout thrash.
 */
export function HoloSurface({
  children,
  variant = 'plane',
  depth = false,
  interactive = true,
  className = '',
  as: Tag = 'div',
}: HoloSurfaceProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null)
  const rafRef = useRef(0)
  const ptrRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [])

  const handlePointerEnter = () => {
    if (!interactive) return
    const el = containerRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    rectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType === 'touch') return
    ptrRef.current.x = e.clientX
    ptrRef.current.y = e.clientY
    if (rafRef.current) return

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      const el = containerRef.current
      if (!el) return
      let r = rectRef.current
      if (!r) {
        const measured = el.getBoundingClientRect()
        r = { left: measured.left, top: measured.top, width: measured.width, height: measured.height }
        rectRef.current = r
      }
      const x = ptrRef.current.x - r.left
      const y = ptrRef.current.y - r.top
      el.style.setProperty('--spot-x', `${x.toFixed(1)}px`)
      el.style.setProperty('--spot-y', `${y.toFixed(1)}px`)
      el.style.setProperty('--spot-opacity', '1')

      if (depth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const rx = ((0.5 - y / Math.max(1, r.height)) * 4).toFixed(2)
        const ry = ((x / Math.max(1, r.width) - 0.5) * 4).toFixed(2)
        el.style.transform = `perspective(960px) rotateX(${rx}deg) rotateY(${ry}deg)`
      }
    })
  }

  const handlePointerLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    rectRef.current = null
    const el = containerRef.current
    if (!el) return
    el.style.setProperty('--spot-opacity', '0')
    if (depth) {
      el.style.transform = ''
    }
  }

  return (
    <Tag
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`holo-spotlight transition-transform duration-300 ease-out ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span className="holo-spotlight-layer" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  )
}
