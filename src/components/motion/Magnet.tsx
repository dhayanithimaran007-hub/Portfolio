import { useEffect, useRef, type ReactNode } from 'react'

interface MagnetProps {
  children: ReactNode
  padding?: number
  strength?: number
  activeTransition?: string
  inactiveTransition?: string
  className?: string
  disabled?: boolean
}

interface MagnetEntry {
  wrapper: HTMLDivElement
  inner: HTMLDivElement
  padding: number
  strength: number
  activeTransition: string
  inactiveTransition: string
  active: boolean
  rectDirty: boolean
  left: number
  top: number
  width: number
  height: number
}

const entries = new Set<MagnetEntry>()
let managerAttached = false
let pointerX = 0
let pointerY = 0
let rafId = 0

function resetEntry(entry: MagnetEntry) {
  if (!entry.active) return
  entry.active = false
  entry.inner.style.transition = entry.inactiveTransition
  entry.inner.style.transform = 'translate3d(0px, 0px, 0px)'
}

function markAllDirty() {
  for (const entry of entries) {
    entry.rectDirty = true
  }
}

function resetAllActive() {
  for (const entry of entries) {
    resetEntry(entry)
  }
}

function flushMagnetFrame() {
  rafId = 0
  const vh = window.innerHeight || 900
  const vw = window.innerWidth || 1280

  for (const entry of entries) {
    if (entry.rectDirty) {
      const r = entry.wrapper.getBoundingClientRect()
      entry.left = r.left
      entry.top = r.top
      entry.width = r.width
      entry.height = r.height
      entry.rectDirty = false
    }

    // Skip elements completely outside the viewport + padding margin
    if (
      entry.top + entry.height < -entry.padding ||
      entry.top > vh + entry.padding ||
      entry.left + entry.width < -entry.padding ||
      entry.left > vw + entry.padding
    ) {
      resetEntry(entry)
      continue
    }

    const centerX = entry.left + entry.width / 2
    const centerY = entry.top + entry.height / 2
    const distX = Math.abs(pointerX - centerX)
    const distY = Math.abs(pointerY - centerY)

    if (distX < entry.width / 2 + entry.padding && distY < entry.height / 2 + entry.padding) {
      entry.active = true
      const offsetX = (pointerX - centerX) / entry.strength
      const offsetY = (pointerY - centerY) / entry.strength
      entry.inner.style.transition = entry.activeTransition
      entry.inner.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0px)`
    } else {
      resetEntry(entry)
    }
  }
}

function onSharedPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return
  pointerX = e.clientX
  pointerY = e.clientY
  if (rafId === 0) {
    rafId = requestAnimationFrame(flushMagnetFrame)
  }
}

function attachSharedListeners() {
  if (managerAttached || typeof window === 'undefined') return
  managerAttached = true
  window.addEventListener('pointermove', onSharedPointerMove, { passive: true })
  window.addEventListener('scroll', markAllDirty, { passive: true })
  window.addEventListener('resize', markAllDirty, { passive: true })
  document.addEventListener('mouseleave', resetAllActive)
  window.addEventListener('blur', resetAllActive)
}

function detachSharedListenersIfEmpty() {
  if (!managerAttached || entries.size > 0) return
  managerAttached = false
  window.removeEventListener('pointermove', onSharedPointerMove)
  window.removeEventListener('scroll', markAllDirty)
  window.removeEventListener('resize', markAllDirty)
  document.removeEventListener('mouseleave', resetAllActive)
  window.removeEventListener('blur', resetAllActive)
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

/**
 * Mouse-following magnetic displacement wrapper driven by one shared passive pointer coordinator.
 * Eliminates duplicate window listeners and skips offscreen layout measurements during dragon tracking.
 */
export function Magnet({
  children,
  padding = 90,
  strength = 4,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
  disabled = false,
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const inner = innerRef.current
    if (!wrapper || !inner || disabled) return

    const coarseQuery = window.matchMedia('(pointer: coarse)')
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (coarseQuery.matches || reducedQuery.matches || navigator.maxTouchPoints > 0) {
      inner.style.transform = 'translate3d(0px, 0px, 0px)'
      return
    }

    const entry: MagnetEntry = {
      wrapper,
      inner,
      padding,
      strength,
      activeTransition,
      inactiveTransition,
      active: false,
      rectDirty: true,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    }

    entries.add(entry)
    attachSharedListeners()

    return () => {
      resetEntry(entry)
      entries.delete(entry)
      detachSharedListenersIfEmpty()
    }
  }, [padding, strength, activeTransition, inactiveTransition, disabled])

  return (
    <div ref={wrapperRef} className={`inline-block ${className}`} data-ui-interactive="true">
      <div ref={innerRef} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  )
}
