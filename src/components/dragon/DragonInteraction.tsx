import { useEffect, useRef } from 'react'

interface DragonInteractionProps {
  onPointerMove: (e: { clientX: number; clientY: number }) => void
  onPointerLeave: () => void
  onPointerDown: (e: { clientX: number; clientY: number }) => void
  isLoginOpen: boolean
}

/**
 * Window-level pointer & touch bridge that tracks cursor position or touch taps
 * inside the hero section and gently returns dragon gaze after touch release.
 */
export function DragonInteraction({
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  isLoginOpen,
}: DragonInteractionProps) {
  const touchResetTimerRef = useRef<number>(0)

  useEffect(() => {
    const clearTouchTimer = () => {
      if (touchResetTimerRef.current) {
        window.clearTimeout(touchResetTimerRef.current)
        touchResetTimerRef.current = 0
      }
    }

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        clearTouchTimer()
      }
      onPointerMove(e)
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (isLoginOpen || e.touches.length !== 1) return
      clearTouchTimer()
      const t = e.touches[0]
      if (t) {
        onPointerMove({ clientX: t.clientX, clientY: t.clientY })
      }
    }

    const handleLeave = () => {
      clearTouchTimer()
      onPointerLeave()
    }

    const handleUpOrCancel = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      clearTouchTimer()
      // Hold dragon gaze & ripple briefly on mobile tap before gliding smoothly back to center
      touchResetTimerRef.current = window.setTimeout(() => {
        touchResetTimerRef.current = 0
        onPointerLeave()
      }, 1400)
    }

    const handleDown = (e: PointerEvent) => {
      if (isLoginOpen) return
      const target = e.target as HTMLElement | null
      if (target && target.closest('button, a, input, form, [data-ui-interactive="true"]')) {
        return
      }
      if (e.pointerType === 'touch') {
        clearTouchTimer()
      }
      onPointerDown({ clientX: e.clientX, clientY: e.clientY })
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    window.addEventListener('pointerup', handleUpOrCancel, { passive: true })
    window.addEventListener('pointercancel', handleUpOrCancel, { passive: true })
    document.addEventListener('mouseleave', handleLeave)
    window.addEventListener('blur', handleLeave)

    return () => {
      clearTouchTimer()
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUpOrCancel)
      window.removeEventListener('pointercancel', handleUpOrCancel)
      document.removeEventListener('mouseleave', handleLeave)
      window.removeEventListener('blur', handleLeave)
    }
  }, [onPointerMove, onPointerLeave, onPointerDown, isLoginOpen])

  return null
}
