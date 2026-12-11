import { useEffect } from 'react'

interface DragonInteractionProps {
  onPointerMove: (e: PointerEvent) => void
  onPointerLeave: () => void
  onPointerDown: (e: PointerEvent) => void
  isLoginOpen: boolean
}

/**
 * Window-level pointer & touch bridge that tracks cursor position inside
 * the hero section and resets cleanly on leave or touch release.
 */
export function DragonInteraction({
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  isLoginOpen,
}: DragonInteractionProps) {
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      onPointerMove(e)
    }

    const handleLeave = () => {
      onPointerLeave()
    }

    const handleUpOrCancel = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        onPointerLeave()
      }
    }

    const handleDown = (e: PointerEvent) => {
      if (isLoginOpen) return
      const target = e.target as HTMLElement | null
      if (target && target.closest('button, a, input, form, [data-ui-interactive="true"]')) {
        return
      }
      onPointerMove(e)
      onPointerDown(e)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    window.addEventListener('pointerup', handleUpOrCancel, { passive: true })
    window.addEventListener('pointercancel', handleUpOrCancel, { passive: true })
    document.addEventListener('mouseleave', handleLeave)
    window.addEventListener('blur', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUpOrCancel)
      window.removeEventListener('pointercancel', handleUpOrCancel)
      document.removeEventListener('mouseleave', handleLeave)
      window.removeEventListener('blur', handleLeave)
    }
  }, [onPointerMove, onPointerLeave, onPointerDown, isLoginOpen])

  return null
}
