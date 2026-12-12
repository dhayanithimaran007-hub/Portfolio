import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { getDragonQualityProfile } from '../dragon/deviceQuality'
import { createProjectCardTexture, type ManagedCardTexture } from './cardArtCanvas'
import { SPIRAL_PROJECTS, SPIRAL_SLOT_SPECS } from './spiralConfig'
import {
  spiralBgFragmentShader,
  spiralBgVertexShader,
  spiralCardFragmentShader,
  spiralCardVertexShader,
} from './spiralShaders'

interface ProjectsSpiralStageProps {
  scrollProgressRef: React.RefObject<number>
  pointerClientRef: React.RefObject<{ x: number; y: number }>
  openProjectIndex: number | null
  openSlotIndex: number | null
  slotRef: React.RefObject<HTMLDivElement | null>
  isModalOpen: boolean
  isIndexOpen: boolean
  prefersReducedMotion: boolean
  onActiveProjectChange: (index: number) => void
  onHoverProjectChange: (projectIndex: number | null) => void
  onSelectSlot: (slotIndex: number) => void
  onProgressTick: (disp: number) => void
  onStageKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
  onWebGLUnavailable: () => void
  stageElementRef: React.RefObject<HTMLDivElement | null>
}

interface SpiralCardRuntime {
  slotIndex: number
  projectIndex: number
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  material: THREE.ShaderMaterial
  managedTex: ManagedCardTexture
  hover: number
  glint: number
  wasHovered: boolean
  openProgress: number
  rollSign: number
  alpha: number
  curK: number
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

function bendCardGeometry(geom: THREE.PlaneGeometry, k: number) {
  const posAttr = geom.getAttribute('position') as THREE.BufferAttribute
  const normAttr = geom.getAttribute('normal') as THREE.BufferAttribute
  const posArr = posAttr.array as Float32Array
  const normArr = normAttr.array as Float32Array

  // Reuse original undeformed X/Y coordinates encoded via UV so repeated bending is exact
  const uvArr = (geom.getAttribute('uv') as THREE.BufferAttribute).array as Float32Array
  const count = posAttr.count
  const width = 2.5
  const height = 1.5625

  if (Math.abs(k) < 1e-4) {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const i2 = i * 2
      posArr[i3] = (uvArr[i2] - 0.5) * width
      posArr[i3 + 1] = (uvArr[i2 + 1] - 0.5) * height
      posArr[i3 + 2] = 0
      normArr[i3] = 0
      normArr[i3 + 1] = 0
      normArr[i3 + 2] = 1
    }
  } else {
    const invK = 1 / k
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const i2 = i * 2
      const flatX = (uvArr[i2] - 0.5) * width
      const flatY = (uvArr[i2 + 1] - 0.5) * height
      const theta = flatX * k
      posArr[i3] = Math.sin(theta) * invK
      posArr[i3 + 1] = flatY
      posArr[i3 + 2] = (1 - Math.cos(theta)) * invK
      normArr[i3] = -Math.sin(theta)
      normArr[i3 + 1] = 0
      normArr[i3 + 2] = Math.cos(theta)
    }
  }
  posAttr.needsUpdate = true
  normAttr.needsUpdate = true
}

export function ProjectsSpiralStage({
  scrollProgressRef,
  pointerClientRef,
  openProjectIndex,
  openSlotIndex,
  slotRef,
  isModalOpen,
  isIndexOpen,
  prefersReducedMotion,
  onActiveProjectChange,
  onHoverProjectChange,
  onSelectSlot,
  onProgressTick,
  onStageKeyDown,
  onWebGLUnavailable,
  stageElementRef,
}: ProjectsSpiralStageProps) {
  // Keep latest callback/prop refs inside the long-lived rAF loop to prevent re-creating WebGL state
  const openProjectRef = useRef<number | null>(openProjectIndex)
  const openSlotRef = useRef<number | null>(openSlotIndex)
  const isModalOpenRef = useRef(isModalOpen)
  const isIndexOpenRef = useRef(isIndexOpen)
  const reducedRef = useRef(prefersReducedMotion)

  const callbacksRef = useRef({
    onActiveProjectChange,
    onHoverProjectChange,
    onSelectSlot,
    onProgressTick,
    onWebGLUnavailable,
  })

  useEffect(() => {
    openProjectRef.current = openProjectIndex
    openSlotRef.current = openSlotIndex
    isModalOpenRef.current = isModalOpen
    isIndexOpenRef.current = isIndexOpen
    reducedRef.current = prefersReducedMotion
    callbacksRef.current = {
      onActiveProjectChange,
      onHoverProjectChange,
      onSelectSlot,
      onProgressTick,
      onWebGLUnavailable,
    }
  }, [
    openProjectIndex,
    openSlotIndex,
    isModalOpen,
    isIndexOpen,
    prefersReducedMotion,
    onActiveProjectChange,
    onHoverProjectChange,
    onSelectSlot,
    onProgressTick,
    onWebGLUnavailable,
  ])

  useEffect(() => {
    const container = stageElementRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      callbacksRef.current.onWebGLUnavailable()
      return
    }

    const stageColor = new THREE.Color('#050505')
    const qualityMaxDpr = getDragonQualityProfile().maxDpr
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qualityMaxDpr))
    renderer.setClearColor(stageColor, 1)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    const onContextLost = (e: Event) => {
      e.preventDefault()
      callbacksRef.current.onWebGLUnavailable()
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120)
    scene.add(camera)

    // Full-screen background nebula & central purple core light triangle
    const bgScene = new THREE.Scene()
    const bgCam = new THREE.Camera()
    const bgGeom = new THREE.BufferGeometry()
    bgGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    )
    const bgUniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uCore: { value: new THREE.Vector2(0.5, 0.5) },
      uStage: { value: stageColor.clone() },
      uAccent: { value: new THREE.Color('#7800FF') },
      uTime: { value: 0 },
      uSpin: { value: 0 },
      uDisp: { value: 0 },
      uTravel: { value: 0 },
      uOpen: { value: 0 },
    }
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: spiralBgVertexShader,
      fragmentShader: spiralBgFragmentShader,
      uniforms: bgUniforms,
      depthTest: false,
      depthWrite: false,
    })
    const bgTri = new THREE.Mesh(bgGeom, bgMat)
    bgTri.frustumCulled = false
    bgScene.add(bgTri)

    // Shared curved card geometry cloned cleanly per mesh so independent curvature works fast
    const baseTemplateGeom = new THREE.PlaneGeometry(2.5, 1.5625, 40, 1)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
    const maxTextureSize = renderer.capabilities.maxTextureSize
    const coreWorld = new THREE.Vector3(1.6, -0.45, -20)

    const cards: SpiralCardRuntime[] = SPIRAL_SLOT_SPECS.map((spec) => {
      const geom = baseTemplateGeom.clone()
      const managedTex = createProjectCardTexture(spec, maxAnisotropy, maxTextureSize)
      const col = new THREE.Color(spec.meta.accentHex)
      const mat = new THREE.ShaderMaterial({
        vertexShader: spiralCardVertexShader,
        fragmentShader: spiralCardFragmentShader,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uMap: { value: managedTex.texture },
          uHasMap: { value: 1 },
          uColor: { value: col },
          uStage: { value: stageColor.clone() },
          uCoreWorld: { value: coreWorld },
          uAlpha: { value: 1 },
          uFog: { value: 0 },
          uHover: { value: 0 },
          uGlint: { value: -1 },
        },
      })
      const mesh = new THREE.Mesh(geom, mat)
      mesh.userData.slotIndex = spec.slotIndex
      mesh.userData.projectIndex = spec.projectIndex
      scene.add(mesh)

      return {
        slotIndex: spec.slotIndex,
        projectIndex: spec.projectIndex,
        mesh,
        material: mat,
        managedTex,
        hover: 0,
        glint: -1,
        wasHovered: false,
        openProgress: 0,
        rollSign: spec.slotIndex % 2 === 0 ? 1 : -1,
        alpha: 1,
        curK: -999,
      }
    })
    baseTemplateGeom.dispose()

    // Responsive rig dimensions & size tracking via ResizeObserver
    let viewW = Math.max(1, container.clientWidth)
    let viewH = Math.max(1, container.clientHeight)
    let containerBoundsDirty = true
    const cachedContainerBounds = { left: 0, top: 0, width: 1, height: 1 }

    const markContainerBoundsDirty = () => {
      containerBoundsDirty = true
    }

    const resize = () => {
      viewW = Math.max(1, container.clientWidth)
      viewH = Math.max(1, container.clientHeight)
      containerBoundsDirty = true
      const aspect = viewW / viewH
      camera.fov = aspect < 0.85 ? 64 : 50
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qualityMaxDpr))
      renderer.setSize(viewW, viewH, false)
      const dpr = renderer.getPixelRatio()
      bgUniforms.uRes.value.set(viewW * dpr, viewH * dpr)
    }
    resize()
    const resizeObs = new ResizeObserver(resize)
    resizeObs.observe(container)
    window.addEventListener('scroll', markContainerBoundsDirty, { passive: true })

    // Visibility & offscreen pausing to preserve hero dragon FPS
    let isVisible = true
    let isPageHidden = document.hidden
    const interObs = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible && !isPageHidden && rafId === 0) {
          lastTime = performance.now()
          rafId = requestAnimationFrame(tick)
        }
      },
      { rootMargin: '120px 0px' }
    )
    interObs.observe(container)

    const onVisibilityChange = () => {
      isPageHidden = document.hidden
      if (isVisible && !isPageHidden && rafId === 0) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    // Pointer, drag-scroll, click, and hover picking (desktop mouse only)
    const raycaster = new THREE.Raycaster()
    const ndcPointer = new THREE.Vector2(99, 99)
    let targetLookX = 0
    let targetLookY = 0
    let lookX = 0
    let lookY = 0
    let pointerInside = false
    let isTouchPtr = false

    let dragActive = false
    let didDrag = false
    let dragStartX = 0
    let dragStartY = 0
    let prevDragX = 0
    let prevDragY = 0
    let currentHoveredSlot: number | null = null

    const onPointerMove = (e: PointerEvent) => {
      isTouchPtr = e.pointerType === 'touch'
      if (containerBoundsDirty) {
        const r = container.getBoundingClientRect()
        cachedContainerBounds.left = r.left
        cachedContainerBounds.top = r.top
        cachedContainerBounds.width = Math.max(1, r.width)
        cachedContainerBounds.height = Math.max(1, r.height)
        containerBoundsDirty = false
      }
      pointerClientRef.current.x = e.clientX
      pointerClientRef.current.y = e.clientY
      pointerInside = true

      if (!isTouchPtr) {
        const nx = ((e.clientX - cachedContainerBounds.left) / cachedContainerBounds.width) * 2 - 1
        const ny = -(((e.clientY - cachedContainerBounds.top) / cachedContainerBounds.height) * 2 - 1)
        ndcPointer.set(nx, ny)
        targetLookX = nx
        targetLookY = ny
      }

      if (dragActive && !isModalOpenRef.current && !isIndexOpenRef.current) {
        const totalMove = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY)
        if (totalMove > 5) {
          didDrag = true
          container.dataset.dragging = 'true'
        }
        if (didDrag) {
          const dx = e.clientX - prevDragX
          const dy = e.clientY - prevDragY
          window.scrollBy(0, -(dy * 2.2 + dx * 1.4))
        }
        prevDragX = e.clientX
        prevDragY = e.clientY
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        isTouchPtr = true
        return
      }
      isTouchPtr = false
      dragActive = true
      didDrag = false
      dragStartX = e.clientX
      dragStartY = e.clientY
      prevDragX = e.clientX
      prevDragY = e.clientY
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const wasDrag = didDrag
      dragActive = false
      didDrag = false
      delete container.dataset.dragging
      if (wasDrag || isModalOpenRef.current || isIndexOpenRef.current) return

      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera)
      const pickables = cards.filter((c) => c.alpha > 0.35).map((c) => c.mesh)
      const hits = raycaster.intersectObjects(pickables, false)
      if (hits.length > 0) {
        const hitSlot = hits[0].object.userData.slotIndex as number
        callbacksRef.current.onSelectSlot(hitSlot)
      }
    }

    const onPointerLeave = () => {
      pointerInside = false
      dragActive = false
      didDrag = false
      delete container.dataset.dragging
      ndcPointer.set(99, 99)
      targetLookX = 0
      targetLookY = 0
      if (currentHoveredSlot !== null) {
        currentHoveredSlot = null
        delete container.dataset.hover
        callbacksRef.current.onHoverProjectChange(null)
      }
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    container.addEventListener('pointerleave', onPointerLeave)

    // Animation state (frame-rate independent exponential easing)
    let disp = reducedRef.current ? 0 : -5.5
    let warp = 0
    let spin = 0
    let travel = 0
    let openAmount = 0
    let lastActiveIdx = -1
    const accentCurrent = new THREE.Color(SPIRAL_PROJECTS[0].accentHex)
    const accentTarget = new THREE.Color(SPIRAL_PROJECTS[0].accentHex)

    // Reusable per-frame vectors/matrices (zero allocations inside tick)
    const worldUp = new THREE.Vector3(0, 1, 0)
    const tmpPos = new THREE.Vector3()
    const tmpNormal = new THREE.Vector3()
    const tmpUp = new THREE.Vector3()
    const tmpRight = new THREE.Vector3()
    const tmpRotMat = new THREE.Matrix4()
    const tmpQuat = new THREE.Quaternion()
    const targetPos = new THREE.Vector3()
    const targetQuat = new THREE.Quaternion()
    const rollQuat = new THREE.Quaternion()
    const forwardAxis = new THREE.Vector3(0, 0, 1)
    const camEuler = new THREE.Euler(0, 0, 0, 'YXZ')
    const projectedCore = new THREE.Vector3()
    const pickables: THREE.Mesh[] = []
    const targetScaleVec = new THREE.Vector3()
    const unitScaleVec = new THREE.Vector3(1, 1, 1)

    let lastTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      if (!isVisible || isPageHidden) {
        rafId = 0
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const reduced = reducedRef.current

      const targetDisp = scrollProgressRef.current ?? 0
      const easeRate = reduced ? 40 : 6
      const prevDisp = disp
      disp += (targetDisp - disp) * (1 - Math.exp(-easeRate * dt))

      const velocity = (disp - prevDisp) / dt
      const warpTarget = reduced ? 0 : THREE.MathUtils.clamp(Math.abs(velocity) * 0.32, 0, 1.3)
      warp += (warpTarget - warp) * (1 - Math.exp(-5 * dt))

      const openTarget = isModalOpenRef.current ? 1 : 0
      openAmount += (openTarget - openAmount) * (1 - Math.exp(-(reduced ? 40 : 5) * dt))

      if (!reduced) {
        spin += dt * 0.03 * (1 - openAmount * 0.7)
        travel = disp * 0.5 + now * 0.00004
      } else {
        travel = disp * 0.5
      }

      // Pointer parallax camera rotation
      lookX += (targetLookX - lookX) * (1 - Math.exp(-3 * dt))
      lookY += (targetLookY - lookY) * (1 - Math.exp(-3 * dt))
      if (!reduced) {
        camera.rotation.set(lookY * 0.035, -lookX * 0.05, 0)
      } else {
        camera.rotation.set(0, 0, 0)
      }
      camera.updateMatrixWorld()

      const activeIdx = Math.round(
        THREE.MathUtils.clamp(disp, 0, Math.max(0, SPIRAL_PROJECTS.length - 1))
      )
      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx
        callbacksRef.current.onActiveProjectChange(activeIdx)
      }
      callbacksRef.current.onProgressTick(disp)

      const accentSrcIdx = openProjectRef.current ?? activeIdx
      accentTarget.set(SPIRAL_PROJECTS[accentSrcIdx].accentHex)
      accentCurrent.lerp(accentTarget, 1 - Math.exp(-3 * dt))

      // Responsive rig configuration
      const isTall = viewW / Math.max(1, viewH) < 0.85
      const axisX = isTall ? 0.65 : 1.6
      const axisY = isTall ? -0.75 : -0.45
      const radius = isTall ? 2.45 : 2.8
      const step = isTall ? 0.82 : 0.8
      const dz = isTall ? 1.4 : 1.35
      const z0 = isTall ? -6.4 : -5.4
      const tilt = isTall ? 0.95 : 0.86
      const theta0 = isTall ? 1.95 : 2.75
      const dir = -1

      coreWorld.set(axisX, axisY, z0 - dz * 12)
      projectedCore.copy(coreWorld).project(camera)
      const dpr = renderer.getPixelRatio()
      bgUniforms.uCore.value.set(
        (projectedCore.x * 0.5 + 0.5) * viewW * dpr,
        (projectedCore.y * 0.5 + 0.5) * viewH * dpr
      )
      bgUniforms.uAccent.value.copy(accentCurrent)
      bgUniforms.uTime.value = now * 0.001
      bgUniforms.uSpin.value = spin
      bgUniforms.uDisp.value = disp
      bgUniforms.uTravel.value = travel
      bgUniforms.uOpen.value = openAmount

      // Raycast hovered card on desktop non-touch pointers
      let rayHitSlot: number | null = null
      if (!isTouchPtr && pointerInside && !isModalOpenRef.current && !isIndexOpenRef.current && !dragActive) {
        raycaster.setFromCamera(ndcPointer, camera)
        pickables.length = 0
        for (let i = 0; i < cards.length; i++) {
          if (cards[i].alpha > 0.35) pickables.push(cards[i].mesh)
        }
        const hits = raycaster.intersectObjects(pickables, false)
        if (hits.length > 0) {
          rayHitSlot = hits[0].object.userData.slotIndex as number
        }
      }

      if (rayHitSlot !== null) {
        container.dataset.hover = 'true'
        if (currentHoveredSlot !== rayHitSlot) {
          currentHoveredSlot = rayHitSlot
          callbacksRef.current.onHoverProjectChange(rayHitSlot % SPIRAL_PROJECTS.length)
        }
      } else if (currentHoveredSlot !== null) {
        currentHoveredSlot = null
        delete container.dataset.hover
        callbacksRef.current.onHoverProjectChange(null)
      }

      // Compute showcase flight target rectangle when modal is open
      let hasSlotTarget = false
      let slotScale = 1
      if (slotRef.current && (isModalOpenRef.current || openAmount > 0.005)) {
        const sRect = slotRef.current.getBoundingClientRect()
        const cRect = container.getBoundingClientRect()
        if (sRect.width > 10 && sRect.height > 10) {
          hasSlotTarget = true
          const F = Math.max(40, Math.min(sRect.width, sRect.height * 1.6))
          const fovRad = THREE.MathUtils.degToRad(camera.fov)
          const D = (2.5 * viewH) / (2 * F * Math.tan(fovRad * 0.5))
          const cx = sRect.left - cRect.left + sRect.width * 0.5
          const cy = sRect.top - cRect.top + sRect.height * 0.5
          const ndcX = (cx / viewW) * 2 - 1
          const ndcY = -(cy / viewH) * 2 + 1
          const halfH = D * Math.tan(fovRad * 0.5)
          const halfW = halfH * camera.aspect
          targetPos.set(ndcX * halfW, ndcY * halfH, -D).applyMatrix4(camera.matrixWorld)
          slotScale = 1

          camEuler.set(
            camera.rotation.x + (reduced ? 0 : lookY * 0.06),
            camera.rotation.y - (reduced ? 0 : lookX * 0.08),
            0,
            'YXZ'
          )
          targetQuat.setFromEuler(camEuler)
        }
      }

      const activeOpenSlot = openSlotRef.current
      const cardCount = cards.length

      for (let k = 0; k < cardCount; k++) {
        const c = cards[k]
        const isHovered = rayHitSlot === k
        const hoverTarget = isHovered && !reduced ? 1 : 0
        c.hover += (hoverTarget - c.hover) * (1 - Math.exp(-9 * dt))

        if (isHovered && !c.wasHovered && !reduced) {
          c.glint = -0.4
        }
        c.wasHovered = isHovered
        if (c.glint >= -0.4 && c.glint < 1.65 && !reduced) {
          c.glint += dt * 2.2
        } else if (reduced || (!isHovered && c.glint >= 1.65)) {
          c.glint = -1
        }

        // Shared-element flight progress
        const isOpenCard = isModalOpenRef.current && activeOpenSlot === k
        if (isOpenCard) {
          c.openProgress = Math.min(1, c.openProgress + dt / (reduced ? 0.12 : 0.95))
        } else if (c.openProgress > 0) {
          c.openProgress = Math.max(0, c.openProgress - dt / (reduced ? 0.12 : 0.85))
        } else {
          c.openProgress = 0
        }

        const rawProg = c.openProgress
        const flightEased = isOpenCard ? easeInOutCubic(rawProg) : easeOutQuart(rawProg)

        // Spiral position math
        const X = k - disp
        const U = theta0 + dir * X * step * (1 - warp * 0.06) + spin
        const z = z0 - X * dz * (1 + warp * 0.2)

        const spiralX = axisX + radius * Math.cos(U)
        const spiralY = axisY + radius * Math.sin(U)

        // Slide toward axis and camera on hover
        tmpPos.set(
          spiralX + (axisX - spiralX) * c.hover * 0.12,
          spiralY + (axisY - spiralY) * c.hover * 0.12,
          z + c.hover * 0.3
        )

        tmpNormal.set(-Math.cos(U), -Math.sin(U), tilt * (1 + c.hover * 0.35)).normalize()
        tmpUp.copy(worldUp).addScaledVector(tmpNormal, -tmpNormal.y)
        if (tmpUp.lengthSq() < 1e-4) tmpUp.set(0, 1, 0)
        tmpUp.normalize()
        tmpRight.crossVectors(tmpUp, tmpNormal).normalize()
        tmpRotMat.makeBasis(tmpRight, tmpUp, tmpNormal)
        tmpQuat.setFromRotationMatrix(tmpRotMat)

        // Curvature flattens on hover and while flying open
        const openFlatten = THREE.MathUtils.smoothstep(flightEased, 0.12, 0.85)
        const kCurv = 0.42 * (1 + warp * 0.9) * (1 - c.hover * 0.25) * (1 - openFlatten)
        if (Math.abs(kCurv - c.curK) > 0.004) {
          bendCardGeometry(c.mesh.geometry, kCurv)
          c.curK = kCurv
        }

        const scaleHover = 1 + c.hover * 0.035

        if (flightEased > 0.001 && hasSlotTarget) {
          c.mesh.position.lerpVectors(tmpPos, targetPos, flightEased)
          if (!reduced) {
            c.mesh.position.z += Math.sin(Math.PI * flightEased) * 0.7
          }
          c.mesh.quaternion.copy(tmpQuat).slerp(targetQuat, flightEased)
          if (!reduced) {
            rollQuat.setFromAxisAngle(forwardAxis, Math.sin(Math.PI * flightEased) * 0.22 * c.rollSign)
            c.mesh.quaternion.multiply(rollQuat)
          }
          targetScaleVec.set(slotScale, slotScale, slotScale)
          c.mesh.scale.set(scaleHover, scaleHover, scaleHover).lerp(targetScaleVec, flightEased)
        } else {
          c.mesh.position.copy(tmpPos)
          c.mesh.quaternion.copy(tmpQuat)
          c.mesh.scale.copy(unitScaleVec).multiplyScalar(scaleHover)
        }

        // Depth test disabled once flying out above spiral so opened card stays unobscured
        c.material.depthTest = rawProg <= 0.02
        c.mesh.renderOrder = rawProg > 0.02 ? 10 : 0

        // Visibility & atmospheric fog calculation
        const back = THREE.MathUtils.smoothstep(X, 1.5, 11.0)
        const frontFade =
          THREE.MathUtils.smoothstep(X, -0.95, -0.25) *
          (1 - back * 0.9) *
          (1 - THREE.MathUtils.smoothstep(X, 9.5, 11.3))
        const dim = 1 - openAmount * (1 - flightEased) * 0.62
        const alpha = (frontFade + (1 - frontFade) * flightEased) * dim
        const fog = Math.min(
          1,
          back * 0.35 * (1 - flightEased) + openAmount * (1 - flightEased) * 0.62
        )

        c.alpha = alpha
        c.mesh.visible = alpha >= 0.002
        c.material.uniforms.uAlpha.value = alpha
        c.material.uniforms.uFog.value = fog
        c.material.uniforms.uHover.value = c.hover
        c.material.uniforms.uGlint.value = c.glint
        c.material.uniforms.uCoreWorld.value.copy(coreWorld)
      }

      renderer.autoClear = false
      renderer.clear()
      renderer.render(bgScene, bgCam)
      renderer.render(scene, camera)

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      resizeObs.disconnect()
      interObs.disconnect()
      window.removeEventListener('scroll', markContainerBoundsDirty)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      container.removeEventListener('pointerleave', onPointerLeave)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)

      for (const c of cards) {
        scene.remove(c.mesh)
        c.mesh.geometry.dispose()
        c.material.dispose()
        c.managedTex.dispose()
      }
      bgGeom.dispose()
      bgMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef, pointerClientRef, slotRef, stageElementRef])

  return (
    <div
      ref={stageElementRef}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${SPIRAL_PROJECTS.length} portfolio projects. Scroll or use arrow keys to travel through the 3D spiral, Enter to open the featured project.`}
      onKeyDown={onStageKeyDown}
      className="vx-stage"
    />
  )
}
