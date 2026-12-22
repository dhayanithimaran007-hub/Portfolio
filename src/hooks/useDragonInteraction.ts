import { useCallback, useEffect, useRef } from 'react'

export interface Vec2Data {
  x: number
  y: number
  set: (x: number, y: number) => Vec2Data
  copy: (v: { x: number; y: number }) => Vec2Data
}

export interface Vec3Data {
  x: number
  y: number
  z: number
  set: (x: number, y: number, z: number) => Vec3Data
  copy: (v: { x: number; y: number; z: number }) => Vec3Data
  lerp: (v: { x: number; y: number; z: number }, alpha: number) => Vec3Data
  multiplyScalar: (s: number) => Vec3Data
}

function createVec2(x = 0, y = 0): Vec2Data {
  const vec: Vec2Data = {
    x,
    y,
    set(nx, ny) {
      vec.x = nx
      vec.y = ny
      return vec
    },
    copy(other) {
      vec.x = other.x
      vec.y = other.y
      return vec
    },
  }
  return vec
}

function createVec3(x = 0, y = 0, z = 0): Vec3Data {
  const vec: Vec3Data = {
    x,
    y,
    z,
    set(nx, ny, nz) {
      vec.x = nx
      vec.y = ny
      vec.z = nz
      return vec
    },
    copy(other) {
      vec.x = other.x
      vec.y = other.y
      vec.z = other.z
      return vec
    },
    lerp(other, alpha) {
      vec.x += (other.x - vec.x) * alpha
      vec.y += (other.y - vec.y) * alpha
      vec.z += (other.z - vec.z) * alpha
      return vec
    },
    multiplyScalar(s) {
      vec.x *= s
      vec.y *= s
      vec.z *= s
      return vec
    },
  }
  return vec
}

export interface DragonInteractionState {
  ndc: Vec2Data
  prevNdc: Vec2Data
  pointerSpeed: number
  pointerInWindow: boolean
  pointerDirty: boolean
  isHoveringDragon: boolean
  hoverEnergy: number
  cursorGlowEnergy: number
  localHit: Vec3Data
  localPrevHit: Vec3Data
  localVelocity: Vec3Data
  hasValidHit: boolean
  burstPending: boolean
  burstActive: boolean
  burstProgress: number
  burstCenter: Vec3Data
  reducedMotion: boolean
}

interface StageBoundsCache {
  left: number
  top: number
  width: number
  height: number
  dirty: boolean
}

export function useDragonInteraction() {
  const stateRef = useRef<DragonInteractionState>({
    ndc: createVec2(0, 0),
    prevNdc: createVec2(0, 0),
    pointerSpeed: 0,
    pointerInWindow: false,
    pointerDirty: false,
    isHoveringDragon: false,
    hoverEnergy: 0,
    cursorGlowEnergy: 0,
    localHit: createVec3(0, 0.05, 0.5),
    localPrevHit: createVec3(0, 0.05, 0.5),
    localVelocity: createVec3(),
    hasValidHit: false,
    burstPending: false,
    burstActive: false,
    burstProgress: 0,
    burstCenter: createVec3(0, 0.05, 0.5),
    reducedMotion: false,
  })

  const boundsRef = useRef<StageBoundsCache>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    dirty: true,
  })
  const pendingCoordsRef = useRef<{ x: number; y: number; has: boolean }>({ x: 0, y: 0, has: false })
  const moveRafRef = useRef(0)

  const measureStageBounds = useCallback(() => {
    const el = document.getElementById('dragon-stage')
    const b = boundsRef.current
    if (!el) {
      b.dirty = true
      return b
    }
    const r = el.getBoundingClientRect()
    b.left = r.left
    b.top = r.top
    b.width = r.width
    b.height = r.height
    b.dirty = false
    return b
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    stateRef.current.reducedMotion = mq.matches
    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = e.matches
    }
    mq.addEventListener('change', handleMotionChange)

    const markBoundsDirty = () => {
      boundsRef.current.dirty = true
    }

    let ro: ResizeObserver | null = null
    const stageEl = document.getElementById('dragon-stage')
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(markBoundsDirty)
      ro.observe(stageEl)
    }

    window.addEventListener('resize', markBoundsDirty, { passive: true })
    window.addEventListener('scroll', markBoundsDirty, { passive: true })

    return () => {
      mq.removeEventListener('change', handleMotionChange)
      ro?.disconnect()
      window.removeEventListener('resize', markBoundsDirty)
      window.removeEventListener('scroll', markBoundsDirty)
      if (moveRafRef.current) {
        cancelAnimationFrame(moveRafRef.current)
        moveRafRef.current = 0
      }
    }
  }, [])

  const applyPointerSample = useCallback(
    (clientX: number, clientY: number) => {
      const b = boundsRef.current.dirty ? measureStageBounds() : boundsRef.current
      const st = stateRef.current
      if (
        !b.width ||
        !b.height ||
        clientX < b.left ||
        clientX > b.left + b.width ||
        clientY < b.top ||
        clientY > b.top + b.height
      ) {
        st.pointerInWindow = false
        st.isHoveringDragon = false
        st.pointerDirty = false
        return
      }

      const nx = ((clientX - b.left) / b.width) * 2 - 1
      const ny = -((clientY - b.top) / b.height) * 2 + 1
      st.prevNdc.copy(st.ndc)
      st.ndc.set(nx, ny)
      const dist = Math.hypot(nx - st.prevNdc.x, ny - st.prevNdc.y)
      st.pointerSpeed = Math.min(1.1, st.pointerSpeed * 0.72 + dist * 11.0)
      st.pointerInWindow = true
      st.pointerDirty = true
    },
    [measureStageBounds]
  )

  const handlePointerMove = useCallback(
    (e: { clientX: number; clientY: number }) => {
      pendingCoordsRef.current.x = e.clientX
      pendingCoordsRef.current.y = e.clientY
      pendingCoordsRef.current.has = true
      if (moveRafRef.current) return

      moveRafRef.current = requestAnimationFrame(() => {
        moveRafRef.current = 0
        if (!pendingCoordsRef.current.has) return
        pendingCoordsRef.current.has = false
        applyPointerSample(pendingCoordsRef.current.x, pendingCoordsRef.current.y)
      })
    },
    [applyPointerSample]
  )

  const handlePointerLeave = useCallback(() => {
    pendingCoordsRef.current.has = false
    const st = stateRef.current
    st.pointerInWindow = false
    st.isHoveringDragon = false
    st.pointerDirty = false
  }, [])

  const triggerBurst = useCallback(
    (coords?: { clientX: number; clientY: number }) => {
      if (coords) {
        pendingCoordsRef.current.has = false
        applyPointerSample(coords.clientX, coords.clientY)
      }
      const st = stateRef.current
      if (st.reducedMotion || !st.pointerInWindow) return
      st.burstPending = true
      st.burstActive = true
      st.burstProgress = 0.001
      if (st.hasValidHit) {
        st.burstCenter.copy(st.localHit)
      } else {
        st.burstCenter.set(0, 0.05, 0.45)
      }
    },
    [applyPointerSample]
  )

  return {
    stateRef,
    handlePointerMove,
    handlePointerLeave,
    triggerBurst,
  }
}
