import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { DragonInteractionState } from '../../hooks/useDragonInteraction'
import type { AdaptiveParticleController } from './adaptiveQuality'
import { getDragonQualityProfile } from './deviceQuality'
import { createDragonGeometry } from './dragonGeometry'
import {
  cursorGlowFragmentShader,
  cursorGlowVertexShader,
  dragonFragmentShader,
  dragonVertexShader,
  emberFragmentShader,
  emberVertexShader,
  eyelidFragmentShader,
  eyelidVertexShader,
  eyeFragmentShader,
  eyeVertexShader,
  hybridEyeFragmentShader,
  hybridEyeVertexShader,
  mouthCavityFragmentShader,
  mouthCavityVertexShader,
  toothFragmentShader,
  toothVertexShader,
} from './DragonShaders'

interface DragonParticlesProps {
  interactionRef: React.RefObject<DragonInteractionState>
  isLoginOpen: boolean
  scrollProgressRef: React.RefObject<number>
  controller: AdaptiveParticleController
  isRenderingActive: boolean
  onDragonHoverChange?: (hovering: boolean) => void
}

export function DragonParticles({
  interactionRef,
  isLoginOpen,
  scrollProgressRef,
  controller,
  isRenderingActive,
  onDragonHoverChange,
}: DragonParticlesProps) {
  const rootGroupRef = useRef<THREE.Group>(null)
  const bodyGroupRef = useRef<THREE.Group>(null)
  const headGroupRef = useRef<THREE.Group>(null)
  const eyesGroupRef = useRef<THREE.Group>(null)
  const raycastMeshRef = useRef<THREE.Mesh>(null)
  const cursorGlowMeshRef = useRef<THREE.Mesh>(null)

  const headMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const bodyMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const eyesMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const hybridEyeMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const eyelidMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const mouthCavityMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const toothMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const emberMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const cursorGlowMaterialRef = useRef<THREE.ShaderMaterial>(null)

  const { camera, gl, size } = useThree()

  // Allocate GPU buffers up to device ceiling once on mount; runtime FPS scaling updates setDrawRange only
  const quality = useMemo(() => getDragonQualityProfile(), [])
  const bundle = useMemo(
    () => createDragonGeometry(quality.maxParticleCount, quality.maxEmberCount),
    [quality.maxParticleCount, quality.maxEmberCount]
  )
  const lastDrawCountsRef = useRef({ head: -1, body: -1, ember: -1 })

  const prevHoverRef = useRef(false)
  const cachedHitFoundRef = useRef(false)
  const cachedCursorNearRef = useRef(false)
  const assembleRef = useRef({ value: 0 })

  // Reusable math objects (zero per-frame allocations)
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const rayNdcTmp = useMemo(() => new THREE.Vector2(), [])
  const worldHitTmp = useMemo(() => new THREE.Vector3(), [])
  const localHeadTmp = useMemo(() => new THREE.Vector3(), [])
  const localBodyTmp = useMemo(() => new THREE.Vector3(), [])
  const prevLocalBodyRef = useRef(new THREE.Vector3(0, -0.5, 0.2))
  const smoothBodyHitRef = useRef(new THREE.Vector3(0, -0.5, 0.2))
  const trailHeadRef = useRef(new THREE.Vector3(0, 0.05, 0.5))
  const trailBodyRef = useRef(new THREE.Vector3(0, -0.5, 0.2))
  const bodyVelTmp = useMemo(() => new THREE.Vector3(), [])
  const cursorWorldTmp = useMemo(() => new THREE.Vector3(), [])
  const cursorRootTmp = useMemo(() => new THREE.Vector3(), [])
  const smoothCursorWorldRef = useRef(new THREE.Vector3(0, 0.1, 1.25))

  const headUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uReducedMotion: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), quality.maxDpr) },
      uPointScale: { value: 1 },
      uPointerLocal: { value: new THREE.Vector3(0, 0.05, 0.5) },
      uPointerTrailLocal: { value: new THREE.Vector3(0, 0.05, 0.5) },
      uPointerVelLocal: { value: new THREE.Vector3() },
      uPointerActive: { value: 0 },
      uPointerSpeed: { value: 0 },
      uBurstProgress: { value: 0 },
      uBurstCenter: { value: new THREE.Vector3(0, 0.05, 0.5) },
    }),
    [gl, quality.maxDpr]
  )

  const bodyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uReducedMotion: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), quality.maxDpr) },
      uPointScale: { value: 1 },
      uPointerLocal: { value: new THREE.Vector3(0, -0.8, 0.3) },
      uPointerTrailLocal: { value: new THREE.Vector3(0, -0.8, 0.3) },
      uPointerVelLocal: { value: new THREE.Vector3() },
      uPointerActive: { value: 0 },
      uPointerSpeed: { value: 0 },
      uBurstProgress: { value: 0 },
      uBurstCenter: { value: new THREE.Vector3(0, -0.6, 0.3) },
    }),
    [gl, quality.maxDpr]
  )

  const eyesUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uReducedMotion: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), quality.maxDpr) },
    }),
    [gl, quality.maxDpr]
  )

  const hybridEyeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uReducedMotion: { value: 0 },
      uEyeGaze: { value: new THREE.Vector2(0, 0) },
      uBlink: { value: 0 },
      uPupilDilate: { value: 0.42 },
    }),
    []
  )

  const eyelidUniforms = useMemo(
    () => ({
      uAssemble: { value: 0 },
      uBlink: { value: 0 },
    }),
    []
  )

  const mouthUniforms = useMemo(() => ({ uAssemble: { value: 0 } }), [])
  const toothUniforms = useMemo(() => ({ uAssemble: { value: 0 } }), [])

  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReducedMotion: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), quality.maxDpr) },
      uAssemble: { value: 0 },
      uPointerRoot: { value: new THREE.Vector3() },
      uPointerGlow: { value: 0 },
    }),
    [gl, quality.maxDpr]
  )

  const cursorGlowUniforms = useMemo(
    () => ({
      uIntensity: { value: 0 },
    }),
    []
  )

  // Apply initial conservative drawRange immediately and keep bounds synced with viewport changes
  useEffect(() => {
    const liveProfile = getDragonQualityProfile({ width: size.width, height: size.height })
    const clampedDpr = Math.min(window.devicePixelRatio || 1, liveProfile.maxDpr)
    gl.setPixelRatio(clampedDpr)
    controller.applyProfileBounds(
      liveProfile,
      quality.maxParticleCount,
      quality.maxEmberCount,
      clampedDpr
    )

    const targetTotal = Math.round(controller.displayedParticles)
    const activeHead = Math.min(bundle.head.count, Math.round(targetTotal * 0.56))
    const activeBody = Math.min(bundle.body.count, Math.max(0, targetTotal - activeHead))
    const activeEmber = Math.min(quality.maxEmberCount, Math.round(controller.displayedEmbers))

    bundle.head.geometry.setDrawRange(0, activeHead)
    bundle.body.geometry.setDrawRange(0, activeBody)
    bundle.emberGeometry.setDrawRange(0, activeEmber)
    lastDrawCountsRef.current.head = activeHead
    lastDrawCountsRef.current.body = activeBody
    lastDrawCountsRef.current.ember = activeEmber
  }, [bundle, controller, gl, quality.maxEmberCount, quality.maxParticleCount, size.height, size.width])

  // Dispose geometries and shader materials cleanly on unmount
  useEffect(() => {
    const mats = [
      headMaterialRef.current,
      bodyMaterialRef.current,
      eyesMaterialRef.current,
      hybridEyeMaterialRef.current,
      eyelidMaterialRef.current,
      mouthCavityMaterialRef.current,
      toothMaterialRef.current,
      emberMaterialRef.current,
      cursorGlowMaterialRef.current,
    ]
    return () => {
      bundle.head.geometry.dispose()
      bundle.body.geometry.dispose()
      bundle.eyesGeometry.dispose()
      bundle.eyeballMeshGeometry.dispose()
      bundle.eyelidMeshGeometry.dispose()
      bundle.mouthCavityGeometry.dispose()
      bundle.teethMeshGeometry.dispose()
      bundle.raycastGeometry.dispose()
      bundle.emberGeometry.dispose()
      for (const m of mats) {
        m?.dispose()
      }
    }
  }, [bundle])

  useEffect(() => {
    const reduced = interactionRef.current.reducedMotion
    if (reduced) {
      assembleRef.current.value = 1
      return
    }

    assembleRef.current.value = 0
    const delayMs = 150
    const durationMs = 2300
    const startWall = performance.now()
    let rafId = 0

    const tickAssemble = (now: number) => {
      const elapsed = now - startWall - delayMs
      if (elapsed < 0) {
        rafId = requestAnimationFrame(tickAssemble)
        return
      }
      const t = Math.min(1, elapsed / durationMs)
      assembleRef.current.value = 1 - Math.pow(1 - t, 3)
      if (t < 1) {
        rafId = requestAnimationFrame(tickAssemble)
      }
    }

    rafId = requestAnimationFrame(tickAssemble)
    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [interactionRef])

  // Mark adaptive controller paused immediately when visibility/intersection halts active loop
  useEffect(() => {
    if (!isRenderingActive) {
      controller.recordFrame(0, performance.now(), false)
    }
  }, [controller, isRenderingActive])

  // Framed so dragon occupies ~45-55% of hero without horn clipping below nav or colliding with mobile text
  const responsiveTransform = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height)
    const isPortrait = size.height > size.width
    const isSmallMobile = size.width < 420
    const isMobile = size.width < 640
    const isTablet = size.width >= 640 && size.width < 1024
    if (isMobile) {
      const mobileScale = isSmallMobile
        ? Math.min(0.62, Math.max(0.49, aspect * 1.12))
        : Math.min(0.68, Math.max(0.50, aspect * 1.12))
      return { scale: mobileScale, posY: isPortrait ? 0.22 : 0.06 }
    }
    if (isTablet) {
      const tabletScale = Math.min(0.92, Math.max(0.70, aspect * 0.92))
      return { scale: tabletScale, posY: isPortrait ? 0.14 : 0.04 }
    }
    return { scale: 1.06, posY: 0.05 }
  }, [size.width, size.height])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.04)
    const elapsed = state.clock.elapsedTime
    const st = interactionRef.current
    const rootGroup = rootGroupRef.current
    const bodyGroup = bodyGroupRef.current
    const headGroup = headGroupRef.current
    const eyesGroup = eyesGroupRef.current
    const rayMesh = raycastMeshRef.current
    const headMat = headMaterialRef.current
    const bodyMat = bodyMaterialRef.current
    const eyesMat = eyesMaterialRef.current
    const emberMat = emberMaterialRef.current
    const glowMat = cursorGlowMaterialRef.current
    const glowMesh = cursorGlowMeshRef.current
    if (!rootGroup || !bodyGroup || !headGroup || !eyesGroup || !rayMesh || !headMat || !bodyMat || !eyesMat || !emberMat) {
      return
    }

    // Measure FPS & slew particle counts smoothly via drawRange with zero buffer re-allocation
    controller.recordFrame(rawDelta, performance.now(), isRenderingActive)
    const activeTotal = Math.round(controller.displayedParticles)
    const activeHead = Math.min(bundle.head.count, Math.round(activeTotal * 0.56))
    const activeBody = Math.min(bundle.body.count, Math.max(0, activeTotal - activeHead))
    const activeEmber = Math.min(quality.maxEmberCount, Math.round(controller.displayedEmbers))

    const drawCache = lastDrawCountsRef.current
    if (drawCache.head !== activeHead) {
      bundle.head.geometry.setDrawRange(0, activeHead)
      drawCache.head = activeHead
    }
    if (drawCache.body !== activeBody) {
      bundle.body.geometry.setDrawRange(0, activeBody)
      drawCache.body = activeBody
    }
    if (drawCache.ember !== activeEmber) {
      bundle.emberGeometry.setDrawRange(0, activeEmber)
      drawCache.ember = activeEmber
    }

    const densityRatio = quality.maxParticleCount > 0 ? activeTotal / quality.maxParticleCount : 1
    const pointScale = 1.0 + (1.0 - Math.min(1, densityRatio)) * 0.16

    const reduced = st.reducedMotion
    const dpr = Math.min(gl.getPixelRatio(), controller.dpr || quality.maxDpr)
    const assemble = assembleRef.current.value

    headMat.uniforms.uTime.value = elapsed
    headMat.uniforms.uAssemble.value = assemble
    headMat.uniforms.uReducedMotion.value = reduced ? 1 : 0
    headMat.uniforms.uPixelRatio.value = dpr
    headMat.uniforms.uPointScale.value = pointScale

    bodyMat.uniforms.uTime.value = elapsed
    bodyMat.uniforms.uAssemble.value = assemble
    bodyMat.uniforms.uReducedMotion.value = reduced ? 1 : 0
    bodyMat.uniforms.uPixelRatio.value = dpr
    bodyMat.uniforms.uPointScale.value = pointScale

    eyesMat.uniforms.uTime.value = elapsed
    eyesMat.uniforms.uAssemble.value = assemble
    eyesMat.uniforms.uReducedMotion.value = reduced ? 1 : 0
    eyesMat.uniforms.uPixelRatio.value = dpr

    if (hybridEyeMaterialRef.current) {
      hybridEyeMaterialRef.current.uniforms.uTime.value = elapsed
      hybridEyeMaterialRef.current.uniforms.uAssemble.value = assemble
      hybridEyeMaterialRef.current.uniforms.uReducedMotion.value = reduced ? 1 : 0
    }
    if (eyelidMaterialRef.current) {
      eyelidMaterialRef.current.uniforms.uAssemble.value = assemble
    }
    if (mouthCavityMaterialRef.current) {
      mouthCavityMaterialRef.current.uniforms.uAssemble.value = assemble
    }
    if (toothMaterialRef.current) {
      toothMaterialRef.current.uniforms.uAssemble.value = assemble
    }

    emberMat.uniforms.uTime.value = elapsed
    emberMat.uniforms.uAssemble.value = assemble
    emberMat.uniforms.uReducedMotion.value = reduced ? 1 : 0
    emberMat.uniforms.uPixelRatio.value = dpr

    st.pointerSpeed *= Math.exp(-4.5 * dt)

    // =========================================================================
    // 1. LIGHTWEIGHT PROXY RAYCASTER + SMOOTHED POINTER UNIFORMS (ZERO CPU LOOP)
    // =========================================================================
    let hitFound = false
    let cursorNearDragon = false
    const fastLerp = 1 - Math.exp(-10.5 * dt)
    const trailLerp = 1 - Math.exp(-4.2 * dt)

    if (st.pointerInWindow && !isLoginOpen) {
      cursorWorldTmp.set(st.ndc.x, st.ndc.y, 0.5).unproject(camera)
      cursorWorldTmp.sub(camera.position).normalize()
      const tPlane = (0.85 - camera.position.z) / (cursorWorldTmp.z || -1)
      cursorWorldTmp.multiplyScalar(tPlane).add(camera.position)
      smoothCursorWorldRef.current.lerp(cursorWorldTmp, 1 - Math.exp(-10.0 * dt))

      if (st.pointerDirty) {
        st.pointerDirty = false
        rayNdcTmp.set(st.ndc.x, st.ndc.y)
        raycaster.setFromCamera(rayNdcTmp, camera)
        const hits = raycaster.intersectObject(rayMesh, false)
        if (hits.length > 0) {
          cachedHitFoundRef.current = true
          cachedCursorNearRef.current = true
          worldHitTmp.copy(hits[0].point)
        } else {
          cachedHitFoundRef.current = false
          worldHitTmp.copy(smoothCursorWorldRef.current)
          cachedCursorNearRef.current = Math.hypot(worldHitTmp.x - rootGroup.position.x, worldHitTmp.y) < 1.75
        }
      } else if (!cachedHitFoundRef.current) {
        worldHitTmp.copy(smoothCursorWorldRef.current)
        cachedCursorNearRef.current = Math.hypot(worldHitTmp.x - rootGroup.position.x, worldHitTmp.y) < 1.75
      }

      hitFound = cachedHitFoundRef.current
      cursorNearDragon = cachedCursorNearRef.current

      localHeadTmp.copy(worldHitTmp)
      headGroup.worldToLocal(localHeadTmp)

      st.localPrevHit.copy(st.localHit)
      if (!st.hasValidHit) {
        st.localHit.copy(localHeadTmp)
        trailHeadRef.current.copy(localHeadTmp)
        st.hasValidHit = true
      } else {
        st.localHit.lerp(localHeadTmp, fastLerp)
      }
      st.localVelocity.lerp(
        {
          x: st.localHit.x - st.localPrevHit.x,
          y: st.localHit.y - st.localPrevHit.y,
          z: st.localHit.z - st.localPrevHit.z,
        },
        1 - Math.exp(-8.0 * dt)
      )
      trailHeadRef.current.lerp(st.localHit, trailLerp)

      localBodyTmp.copy(worldHitTmp)
      bodyGroup.worldToLocal(localBodyTmp)
      smoothBodyHitRef.current.lerp(localBodyTmp, fastLerp)
      bodyVelTmp.subVectors(smoothBodyHitRef.current, prevLocalBodyRef.current)
      prevLocalBodyRef.current.copy(smoothBodyHitRef.current)
      trailBodyRef.current.lerp(smoothBodyHitRef.current, trailLerp)
    } else {
      cachedHitFoundRef.current = false
      cachedCursorNearRef.current = false
      st.localVelocity.multiplyScalar(Math.exp(-5.0 * dt))
      bodyVelTmp.multiplyScalar(0)
    }

    st.isHoveringDragon = hitFound
    if (hitFound !== prevHoverRef.current) {
      prevHoverRef.current = hitFound
      onDragonHoverChange?.(hitFound)
    }

    const targetHoverEnergy = cursorNearDragon ? (hitFound ? 1.0 : 0.45) : 0
    const hoverRate = cursorNearDragon ? 6.0 : 3.8
    st.hoverEnergy += (targetHoverEnergy - st.hoverEnergy) * (1 - Math.exp(-hoverRate * dt))

    const targetGlowEnergy =
      controller.effectsEnabled && st.pointerInWindow && !isLoginOpen && !reduced ? 1 : 0
    st.cursorGlowEnergy += (targetGlowEnergy - st.cursorGlowEnergy) * (1 - Math.exp(-5.5 * dt))

    if (glowMesh && glowMat) {
      const glowVisible = controller.effectsEnabled && st.cursorGlowEnergy > 0.005
      glowMesh.visible = glowVisible
      if (glowVisible) {
        glowMesh.position.copy(smoothCursorWorldRef.current)
        glowMesh.position.z = 1.25
        glowMat.uniforms.uIntensity.value = st.cursorGlowEnergy * (hitFound ? 0.85 : 0.55)
      }
    }

    headMat.uniforms.uPointerLocal.value.set(st.localHit.x, st.localHit.y, st.localHit.z)
    headMat.uniforms.uPointerTrailLocal.value.copy(trailHeadRef.current)
    headMat.uniforms.uPointerVelLocal.value.set(st.localVelocity.x, st.localVelocity.y, st.localVelocity.z)
    headMat.uniforms.uPointerActive.value = st.hoverEnergy
    headMat.uniforms.uPointerSpeed.value = Math.min(1.0, st.pointerSpeed)

    bodyMat.uniforms.uPointerLocal.value.copy(smoothBodyHitRef.current)
    bodyMat.uniforms.uPointerTrailLocal.value.copy(trailBodyRef.current)
    bodyMat.uniforms.uPointerVelLocal.value.copy(bodyVelTmp)
    bodyMat.uniforms.uPointerActive.value = st.hoverEnergy * 0.68
    bodyMat.uniforms.uPointerSpeed.value = Math.min(1.0, st.pointerSpeed)

    cursorRootTmp.copy(smoothCursorWorldRef.current)
    rootGroup.worldToLocal(cursorRootTmp)
    emberMat.uniforms.uPointerRoot.value.copy(cursorRootTmp)
    emberMat.uniforms.uPointerGlow.value = st.cursorGlowEnergy

    // Synchronized eye gaze tracking + subtle micro-saccade + smooth pupil dilation & blink
    const activeTrack = st.pointerInWindow && !reduced && !isLoginOpen
    const nx = activeTrack ? st.ndc.x : 0
    const ny = activeTrack ? st.ndc.y : 0

    // Head: ±12° (±0.21 rad) horizontal, ±7° (±0.12 rad) vertical around resting pitch 0.10
    const targetHeadYaw = nx * 0.21 + (isLoginOpen ? 0.08 : 0)
    const targetHeadPitch = 0.10 - ny * 0.12
    const headEase = 1 - Math.exp(-5.2 * dt)
    headGroup.rotation.y += (targetHeadYaw - headGroup.rotation.y) * headEase
    headGroup.rotation.x += (targetHeadPitch - headGroup.rotation.x) * headEase

    // Smooth non-distracting reptilian blink cycle (~every 5.4s, 0.25s smooth closure)
    let blinkAmount = 0
    if (!reduced && assemble > 0.85) {
      const cycle = (elapsed + 1.8) % 5.4
      const dur = 0.25
      if (cycle < dur) {
        const u = cycle / dur
        blinkAmount = Math.sin(u * Math.PI)
        blinkAmount *= blinkAmount
      }
    }

    const idleMicroX = activeTrack || reduced ? 0 : Math.sin(elapsed * 0.65) * 0.028
    const idleMicroY = activeTrack || reduced ? 0 : Math.cos(elapsed * 0.48) * 0.016
    const targetGazeX = nx * 0.26 + idleMicroX
    const targetGazeY = ny * 0.18 + idleMicroY
    const targetDilate = reduced
      ? 0.42
      : 0.42 + Math.sin(elapsed * 1.15) * 0.12 - Math.min(0.20, st.pointerSpeed * 0.18)

    const eyeEase = 1 - Math.exp(-9.0 * dt)
    if (hybridEyeMaterialRef.current) {
      const uni = hybridEyeMaterialRef.current.uniforms
      const gazeVec = uni.uEyeGaze.value as THREE.Vector2
      gazeVec.x += (targetGazeX - gazeVec.x) * eyeEase
      gazeVec.y += (targetGazeY - gazeVec.y) * eyeEase
      uni.uBlink.value = blinkAmount
      uni.uPupilDilate.value += (targetDilate - uni.uPupilDilate.value) * (1 - Math.exp(-4.5 * dt))
    }
    if (eyelidMaterialRef.current) {
      eyelidMaterialRef.current.uniforms.uBlink.value = blinkAmount
    }
    eyesGroup.rotation.set(0, 0, 0)

    // Neck & Shoulders/Wings: ±3° (±0.052 rad) delayed follow
    const targetNeckYaw = nx * 0.052 + (isLoginOpen ? 0.03 : 0)
    const targetNeckPitch = -ny * 0.042
    const neckEase = 1 - Math.exp(-2.6 * dt)
    bodyGroup.rotation.y += (targetNeckYaw - bodyGroup.rotation.y) * neckEase
    bodyGroup.rotation.x += (targetNeckPitch - bodyGroup.rotation.x) * neckEase

    // Gentle idle breathing & centering
    const scrollP = scrollProgressRef.current ?? 0
    const targetPosX = isLoginOpen ? -0.45 : 0
    const breathY = reduced ? 0 : Math.sin(elapsed * 1.15) * 0.03
    const targetPosY = responsiveTransform.posY + breathY - scrollP * 0.35

    rootGroup.position.x += (targetPosX - rootGroup.position.x) * headEase
    rootGroup.position.y += (targetPosY - rootGroup.position.y) * headEase

    // =========================================================================
    // 2. CLICK ENERGY BURST
    // =========================================================================
    if (st.burstActive) {
      st.burstProgress += dt * 1.35
      if (st.burstProgress >= 1) {
        st.burstActive = false
        st.burstProgress = 0
      }
    }
    if (st.burstPending) {
      st.burstPending = false
    }
    headMat.uniforms.uBurstProgress.value = st.burstProgress
    headMat.uniforms.uBurstCenter.value.set(st.burstCenter.x, st.burstCenter.y, st.burstCenter.z)
    bodyMat.uniforms.uBurstProgress.value = st.burstProgress
    bodyMat.uniforms.uBurstCenter.value.set(st.burstCenter.x, st.burstCenter.y, st.burstCenter.z)
  })

  return (
    <>
      {/* Glowing purple cursor aura */}
      <mesh ref={cursorGlowMeshRef} position={[0, 0.1, 1.25]}>
        <planeGeometry args={[1.65, 1.65]} />
        <shaderMaterial
          ref={cursorGlowMaterialRef}
          vertexShader={cursorGlowVertexShader}
          fragmentShader={cursorGlowFragmentShader}
          uniforms={cursorGlowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group
        ref={rootGroupRef}
        position={[0, responsiveTransform.posY, 0]}
        scale={responsiveTransform.scale}
      >
        {/* Neck, Armored Chest & Large Wings (delayed ±3° tracking) */}
        <group ref={bodyGroupRef}>
          <points geometry={bundle.body.geometry} frustumCulled={false}>
            <shaderMaterial
              ref={bodyMaterialRef}
              vertexShader={dragonVertexShader}
              fragmentShader={dragonFragmentShader}
              uniforms={bodyUniforms}
              transparent
              depthTest
              depthWrite
              blending={THREE.NormalBlending}
            />
          </points>
        </group>

        {/* Articulated Dragon Head, Jaw, Fangs & Horns (±12° horizontal, ±7° vertical) */}
        <group ref={headGroupRef} position={[0, 0.08, 0.02]} rotation={[0.10, 0, 0]}>
          <mesh ref={raycastMeshRef} geometry={bundle.raycastGeometry}>
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>

          <points geometry={bundle.head.geometry} frustumCulled={false}>
            <shaderMaterial
              ref={headMaterialRef}
              vertexShader={dragonVertexShader}
              fragmentShader={dragonFragmentShader}
              uniforms={headUniforms}
              transparent
              depthTest
              depthWrite
              blending={THREE.NormalBlending}
            />
          </points>

          {/* Dark interior mouth cavity for genuine depth & shadow */}
          <mesh geometry={bundle.mouthCavityGeometry}>
            <shaderMaterial
              ref={mouthCavityMaterialRef}
              vertexShader={mouthCavityVertexShader}
              fragmentShader={mouthCavityFragmentShader}
              uniforms={mouthUniforms}
              transparent
              depthTest
              depthWrite
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Individually modeled sharp dragon fangs & teeth */}
          <mesh geometry={bundle.teethMeshGeometry}>
            <shaderMaterial
              ref={toothMaterialRef}
              vertexShader={toothVertexShader}
              fragmentShader={toothFragmentShader}
              uniforms={toothUniforms}
              transparent
              depthTest
              depthWrite
            />
          </mesh>

          {/* Heavy shadowed upper & lower reptilian eyelids */}
          <mesh geometry={bundle.eyelidMeshGeometry}>
            <shaderMaterial
              ref={eyelidMaterialRef}
              vertexShader={eyelidVertexShader}
              fragmentShader={eyelidFragmentShader}
              uniforms={eyelidUniforms}
              transparent
              depthTest
              depthWrite
            />
          </mesh>

          {/* Fierce Glowing Fiery Eyes with Vertical Black Slit Pupils */}
          <group ref={eyesGroupRef}>
            <mesh geometry={bundle.eyeballMeshGeometry}>
              <shaderMaterial
                ref={hybridEyeMaterialRef}
                vertexShader={hybridEyeVertexShader}
                fragmentShader={hybridEyeFragmentShader}
                uniforms={hybridEyeUniforms}
                transparent
                depthTest
                depthWrite
              />
            </mesh>
            <points geometry={bundle.eyesGeometry} frustumCulled={false}>
              <shaderMaterial
                ref={eyesMaterialRef}
                vertexShader={eyeVertexShader}
                fragmentShader={eyeFragmentShader}
                uniforms={eyesUniforms}
                transparent
                depthTest
                depthWrite
                blending={THREE.NormalBlending}
              />
            </points>
          </group>
        </group>

        {/* GPU-Driven Floating Ember Sparks */}
        <points geometry={bundle.emberGeometry} frustumCulled={false}>
          <shaderMaterial
            ref={emberMaterialRef}
            vertexShader={emberVertexShader}
            fragmentShader={emberFragmentShader}
            uniforms={emberUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </>
  )
}
