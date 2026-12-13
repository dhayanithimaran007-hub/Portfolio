import * as THREE from 'three'

export interface ParticleLayerData {
  geometry: THREE.BufferGeometry
  count: number
}

export interface DragonGeometryBundle {
  head: ParticleLayerData
  body: ParticleLayerData
  eyesGeometry: THREE.BufferGeometry
  eyeballMeshGeometry: THREE.BufferGeometry
  eyelidMeshGeometry: THREE.BufferGeometry
  mouthCavityGeometry: THREE.BufferGeometry
  teethMeshGeometry: THREE.BufferGeometry
  raycastGeometry: THREE.BufferGeometry
  emberGeometry: THREE.BufferGeometry
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123
  return h - Math.floor(h)
}

/** Deterministic 2D/3D cellular scale crack pattern returning [plateHeight, creviceAO] */
function evaluateOsteodermScale(x: number, y: number, z: number, freq: number): [number, number] {
  const ax = Math.abs(x)
  const u = (z * 0.85 + y * 0.55) * freq
  const v = (ax * 1.1 + Math.atan2(x, y + 0.35) * 0.45) * freq

  const iu = Math.floor(u)
  const iv = Math.floor(v)
  const fu = u - iu
  const fv = v - iv

  let minD1 = 9.0
  let minD2 = 9.0
  for (let du = -1; du <= 1; du++) {
    for (let dv = -1; dv <= 1; dv++) {
      const cu = iu + du
      const cv = iv + dv
      const rx = 0.5 + (hash3(cu, cv, 1.3) - 0.5) * 0.58
      const ry = 0.5 + (hash3(cu, cv, 7.9) - 0.5) * 0.58
      const dx = du + rx - fu
      const dy = dv + ry - fv
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < minD1) {
        minD2 = minD1
        minD1 = d
      } else if (d < minD2) {
        minD2 = d
      }
    }
  }

  // Sharp gap between irregular polygonal dragon scale plates
  const edgeDist = minD2 - minD1
  const plateMask = smoothstep(0.03, 0.22, edgeDist)
  const dome = clamp(1.0 - minD1 * 0.85, 0.25, 1.0)
  return [plateMask * dome, mix(0.14, 1.0, plateMask)]
}

interface ScaleSampleResult {
  lift: number
  ridge: number
  ao: number
  edgeMask: number
  phase: number
  dU: number
  dV: number
  keepProb: number
}

/**
 * Evaluates a pointed, top-over-bottom overlapping reptilian shield shingle grid.
 * Row +1 physically overlaps row 0, casting dark underlap shadows onto tucked roots
 * and lifting each curved shield edge & central keel toward the light.
 */
function evaluateShieldShingle(u: number, v: number): ScaleSampleResult {
  const rowBase = Math.floor(v)
  let minUpperGap = 9.0

  for (let dr = 1; dr >= -1; dr--) {
    const rv = rowBase + dr
    const rowShift = (rv & 1) * 0.5
    const uShifted = u - rowShift
    const cuBase = Math.floor(uShifted)

    let bestBorder = -1
    let bestNx = 0
    let bestDy = 0
    let bestCu = 0

    for (let dc = -1; dc <= 1; dc++) {
      const cu = cuBase + dc
      const jU = (hash3(cu, rv, 2.1) - 0.5) * 0.06
      const jV = (hash3(cu, rv, 6.7) - 0.5) * 0.05
      const centerU = cu + 0.5 + rowShift + jU
      const centerV = rv + 0.5 + jV

      const dx = u - centerU
      const dy = v - centerV
      if (dy < -0.78 || dy > 0.74 || Math.abs(dx) > 0.74) {
        if (dy < -0.78 && Math.abs(dx) <= 0.68) {
          const gapV = (-0.78 - dy) * 1.26
          if (gapV < minUpperGap) minUpperGap = gapV
        }
        continue
      }

      // Pointed gothic-shield reptilian scale silhouette (broad upper armor shoulders -> pointed lower tip)
      const tTip = clamp((0.78 + dy) / 1.54, 0, 1)
      const halfW = 0.68 * Math.pow(tTip, 0.56)
      const nxS = dx / Math.max(0.04, halfW)
      const absNx = Math.abs(nxS)

      if (absNx <= 1.0) {
        const borderClear = Math.min(1.0 - absNx, (dy + 0.78) * 1.26)
        if (borderClear > bestBorder) {
          bestBorder = borderClear
          bestNx = nxS
          bestDy = dy
          bestCu = cu
        }
      } else {
        const gapOut = Math.max(absNx - 1.0, (-0.78 - dy) * 1.26)
        if (gapOut < minUpperGap) minUpperGap = gapOut
      }
    }

    if (bestBorder >= 0) {
      const absNx = Math.abs(bestNx)
      const arch = Math.sqrt(Math.max(0.08, 1.0 - absNx * absNx * 0.82))
      // Shingled axial cant: top root tucks beneath upper row while bottom pointed lip projects outward
      const cantTilt = smoothstep(0.62, -0.58, bestDy) * 0.64
      const keel =
        Math.exp(-bestNx * bestNx * 14.0) *
        smoothstep(0.58, -0.25, bestDy) *
        smoothstep(-0.78, -0.40, bestDy)
      const edgeRim =
        smoothstep(0.36, 0.16, bestBorder) * smoothstep(0.09, 0.15, bestBorder)
      const castShadow = smoothstep(0.04, 0.30, minUpperGap)
      const seamCut = smoothstep(0.07, 0.18, bestBorder)

      const ao = clamp(mix(0.14, 1.0, seamCut * (0.34 + 0.66 * castShadow)), 0.12, 1.0)
      const lift =
        arch * 0.42 +
        cantTilt +
        keel * 0.44 +
        edgeRim * 0.34 -
        (1.0 - castShadow) * 0.28 -
        (1.0 - seamCut) * 0.36
      const ridge = clamp(0.38 + keel * 0.48 + edgeRim * 0.46 + cantTilt * 0.32 + arch * 0.18, 0, 1)
      const edgeMask = clamp(edgeRim * 0.98 + keel * 0.56, 0, 1)
      const phase = hash3(bestCu, rv, 11.3)
      const dU = -bestNx * 0.82 - Math.sign(bestNx) * keel * 0.44
      const dV = -0.34 + smoothstep(0.0, 0.68, bestDy) * 0.36

      // Wide crisp black underlap trench + subtle structured interior grain with dense bright scale rims
      const inShadowTrench = bestBorder < 0.14 || minUpperGap < 0.13
      const lattice = Math.abs(Math.sin(u * 26.0) * Math.sin(v * 26.0))
      const plateFillProb = mix(0.68, 0.96, clamp(lattice * 0.50 + edgeRim * 0.62 + keel * 0.44 + cantTilt * 0.28, 0, 1))
      const keepProb = inShadowTrench ? 0.0 : clamp(plateFillProb, 0, 1)
      return { lift, ridge, ao, edgeMask, phase, dU, dV, keepProb }
    }
  }

  return {
    lift: -0.35,
    ridge: 0.12,
    ao: 0.12,
    edgeMask: 0.0,
    phase: 0.5,
    dU: 0,
    dV: 0,
    keepProb: 0.0,
  }
}

/**
 * Evaluates anatomically oriented dragon scales per particle across neck, throat,
 * chest, cheeks, forehead, snout, and lower jaw so particles construct real overlapping armor.
 */
function evaluateLayeredDragonScale(
  px: number,
  py: number,
  pz: number,
  pt: number
): { result: ScaleSampleResult; tX: [number, number, number]; tY: [number, number, number]; liftScale: number } | null {
  if (pt === 0) {
    // Neck, collar & broad shoulders — unified bold interlocking shield armor scales
    const neckAngle = Math.atan2(px, pz + 0.28)
    const lowerFlare = smoothstep(-0.05, -2.55, py)

    // Tangent frame wrapping curved neck & shoulder column
    const cA = Math.cos(neckAngle)
    const sA = Math.sin(neckAngle)
    const tX: [number, number, number] = [cA, 0, -sA]
    const tY: [number, number, number] = [0, 1, 0]

    // Bold 4-to-5-across dragon neck & shoulder plates tapering larger down toward chest & shoulders
    const shieldU = neckAngle * mix(3.45, 2.72, lowerFlare)
    const axialRate = mix(4.25, 3.05, lowerFlare)
    const shieldV = py * axialRate - Math.abs(neckAngle) * 0.42
    const shield = evaluateShieldShingle(shieldU, shieldV)

    const throatKeelBoost = Math.exp(-px * px * 9.5) * smoothstep(0.0, -2.4, py) * 0.12
    return {
      result: {
        ...shield,
        ridge: clamp(shield.ridge + throatKeelBoost, 0, 1),
      },
      tX,
      tY,
      liftScale: mix(0.036, 0.052, lowerFlare),
    }
  }

  if (pt === 1) {
    // Skull, forehead, cheeks, snout & lower jaw — oriented cleanly across the visible tangent plane
    const ax = Math.abs(px)
    const sgn = px >= 0 ? 1 : -1

    if (py < -0.05) {
      // Lower jaw & chin plates sweeping symmetrically outward & down toward jawline
      const u = (ax * 0.85 - pz * 0.55) * 6.8
      const v = (py * 0.95 - pz * 0.35) * 7.0
      const res = evaluateShieldShingle(u, v)
      return {
        result: res,
        tX: [sgn * 0.85, 0, -0.52],
        tY: [0, 0.92, -0.38],
        liftScale: 0.019,
      }
    }

    const cheekZone = smoothstep(0.22, 0.42, ax)
    if (cheekZone > 0.5) {
      // Cheek plates & temple armor: overlapping shields angled outward-backward toward cheek horns
      const u = (py * 0.92 - pz * 0.38) * 6.8
      const v = (-ax * 0.95 - pz * 0.48) * 6.8
      const res = evaluateShieldShingle(u, v)
      return {
        result: res,
        tX: [0, 0.92, -0.38],
        tY: [-sgn * 0.88, 0, -0.46],
        liftScale: 0.020,
      }
    }

    // Broad armored forehead, brow & nasal bridge scales visible head-on
    const u = ax * 7.4
    const v = (py * 0.95 - pz * 0.72) * 7.0
    const res = evaluateShieldShingle(u, v)
    return {
      result: res,
      tX: [sgn, 0, 0],
      tY: [0, 0.76, -0.65],
      liftScale: 0.020,
    }
  }

  return null
}

interface MeshAccumulator {
  positions: number[]
  normals: number[]
  indices: number[]
  /** 0 = neck, 1 = skull/jaw, 2 = horn/spike, 3 = teeth, 4 = wing */
  partTypes: number[]
  ridgeWeights: number[]
  aoWeights: number[]
}

function createAcc(): MeshAccumulator {
  return {
    positions: [],
    normals: [],
    indices: [],
    partTypes: [],
    ridgeWeights: [],
    aoWeights: [],
  }
}

function recomputeNormals(acc: MeshAccumulator): void {
  const vCount = acc.positions.length / 3
  const nx = new Float32Array(vCount)
  const ny = new Float32Array(vCount)
  const nz = new Float32Array(vCount)

  for (let i = 0; i < acc.indices.length; i += 3) {
    const ia = acc.indices[i]
    const ib = acc.indices[i + 1]
    const ic = acc.indices[i + 2]

    const ax = acc.positions[ia * 3], ay = acc.positions[ia * 3 + 1], az = acc.positions[ia * 3 + 2]
    const bx = acc.positions[ib * 3], by = acc.positions[ib * 3 + 1], bz = acc.positions[ib * 3 + 2]
    const cx = acc.positions[ic * 3], cy = acc.positions[ic * 3 + 1], cz = acc.positions[ic * 3 + 2]

    const cbx = cx - bx, cby = cy - by, cbz = cz - bz
    const abx = ax - bx, aby = ay - by, abz = az - bz

    const fnx = cby * abz - cbz * aby
    const fny = cbz * abx - cbx * abz
    const fnz = cbx * aby - cby * abx

    nx[ia] += fnx; ny[ia] += fny; nz[ia] += fnz
    nx[ib] += fnx; ny[ib] += fny; nz[ib] += fnz
    nx[ic] += fnx; ny[ic] += fny; nz[ic] += fnz
  }

  for (let i = 0; i < vCount; i++) {
    const l = Math.hypot(nx[i], ny[i], nz[i]) || 1
    acc.normals[i * 3] = nx[i] / l
    acc.normals[i * 3 + 1] = ny[i] / l
    acc.normals[i * 3 + 2] = nz[i] / l
  }
}

/**
 * Adds a sculpted curved horn or spike with keeled/ridged cross-section
 * along a 3D CatmullRomCurve3.
 */
function addKeeledHorn(
  acc: MeshAccumulator,
  pts: THREE.Vector3[],
  r0: number,
  r1: number,
  radialSegs: number,
  tubularSegs: number,
  ringFreq: number,
  partType: number,
  keelFlatten = 0.78
): void {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)
  const baseV = acc.positions.length / 3
  const ringV = radialSegs + 1

  let prevUp = new THREE.Vector3(0, 1, 0)
  const stations: { c: THREE.Vector3; r: THREE.Vector3; u: THREE.Vector3; f: THREE.Vector3; t: number }[] = []

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs
    const c = curve.getPointAt(t)
    const f = curve.getTangentAt(t).normalize()
    let right = new THREE.Vector3().crossVectors(f, prevUp)
    if (right.lengthSq() < 1e-5) right = new THREE.Vector3(1, 0, 0)
    else right.normalize()
    const up = new THREE.Vector3().crossVectors(right, f).normalize()
    prevUp = up
    stations.push({ c, r: right, u: up, f, t })
  }

  for (let i = 0; i <= tubularSegs; i++) {
    const st = stations[i]
    const radBase = mix(r0, r1, Math.pow(st.t, 0.78))
    const ringWave = ringFreq > 0 ? 0.5 + 0.5 * Math.sin(st.t * ringFreq) : 0.5
    const rad = radBase * (1 + (ringFreq > 0 ? (ringWave - 0.5) * 0.14 : 0))

    for (let j = 0; j <= radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2
      // Angular keeled oval cross-section (sharp top & bottom keels, not smooth tube)
      const cosT = Math.cos(theta)
      const sinT = Math.sin(theta)
      const keel = Math.pow(Math.abs(sinT), 3.0) * 0.22
      const flute = Math.cos(theta * 4.0) * 0.06
      const lx = cosT * rad * keelFlatten * (1 + flute)
      const ly = sinT * rad * (1.12 + keel)

      const wp = st.c.clone().addScaledVector(st.r, lx).addScaledVector(st.u, ly)
      acc.positions.push(wp.x, wp.y, wp.z)
      acc.normals.push(0, 1, 0)
      acc.partTypes.push(partType)
      acc.ridgeWeights.push(partType === 3 ? 1.0 : clamp(0.55 + ringWave * 0.35 + keel, 0, 1))
      acc.aoWeights.push(partType === 3 ? 1.0 : mix(0.55, 1.0, ringWave))
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseV + i * ringV + j
      const b = baseV + (i + 1) * ringV + j
      const c = baseV + (i + 1) * ringV + (j + 1)
      const d = baseV + i * ringV + (j + 1)
      acc.indices.push(a, b, d, b, c, d)
    }
  }

  // Sharp tip vertex
  const last = stations[stations.length - 1]
  const tipIdx = acc.positions.length / 3
  const tipPt = last.c.clone().addScaledVector(last.f, r1 * 1.4)
  acc.positions.push(tipPt.x, tipPt.y, tipPt.z)
  acc.normals.push(last.f.x, last.f.y, last.f.z)
  acc.partTypes.push(partType)
  acc.ridgeWeights.push(1.0)
  acc.aoWeights.push(1.0)

  const lastRing = baseV + tubularSegs * ringV
  for (let j = 0; j < radialSegs; j++) {
    acc.indices.push(lastRing + j, tipIdx, lastRing + j + 1)
  }
}

/**
 * Adds a thin sculpted triangular wing membrane + wing bone framework.
 */
function addWingTriangle(
  acc: MeshAccumulator,
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  segsU: number,
  segsV: number,
  scallopDepth: number,
  flipWinding = false
): void {
  // Sculpted thin wing membrane with consistent +Z front-facing winding
  const baseV = acc.positions.length / 3
  const n = new THREE.Vector3()
    .subVectors(b, a)
    .cross(new THREE.Vector3().subVectors(c, a))
    .normalize()
  if (flipWinding) n.negate()

  for (let iu = 0; iu <= segsU; iu++) {
    const u = iu / segsU
    for (let iv = 0; iv <= segsV; iv++) {
      const v = (iv / segsV) * (1 - u)
      const w = 1 - u - v

      const p = new THREE.Vector3()
        .addScaledVector(a, w)
        .addScaledVector(b, u)
        .addScaledVector(c, v)

      const edgeFactor = Math.sin(clamp(u / Math.max(0.01, u + v), 0, 1) * Math.PI)
      const trailMask = smoothstep(0.35, 0.0, w)
      p.y += edgeFactor * trailMask * scallopDepth
      p.addScaledVector(n, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * -0.05)

      acc.positions.push(p.x, p.y, p.z)
      acc.normals.push(n.x, n.y, n.z)
      acc.partTypes.push(4)
      acc.ridgeWeights.push(0.35 + (1 - w) * 0.25)
      acc.aoWeights.push(0.55 + trailMask * 0.25)
    }
  }

  const rowStride = segsV + 1
  for (let iu = 0; iu < segsU; iu++) {
    for (let iv = 0; iv < segsV; iv++) {
      const i00 = baseV + iu * rowStride + iv
      const i10 = baseV + (iu + 1) * rowStride + iv
      const i01 = baseV + iu * rowStride + (iv + 1)
      const i11 = baseV + (iu + 1) * rowStride + (iv + 1)
      if (flipWinding) {
        acc.indices.push(i00, i01, i10)
        if (iu + iv + 1 < segsU) acc.indices.push(i10, i01, i11)
      } else {
        acc.indices.push(i00, i10, i01)
        if (iu + iv + 1 < segsU) acc.indices.push(i10, i11, i01)
      }
    }
  }
}

/**
 * Builds a broad, heavy, crocodilian-style Western Fantasy Dragon Upper Skull:
 * wide armored cranium, prominent angular brow ridges, deep eye sockets,
 * layered cheek plates, broad forward-projecting muzzle, and clearly visible nostrils.
 */
function buildDragonSkullMesh(acc: MeshAccumulator): void {
  const zStations = 72
  const radialSegs = 80
  const baseV = acc.positions.length / 3
  const ringV = radialSegs + 1

  for (let iz = 0; iz <= zStations; iz++) {
    const t = iz / zStations // 0 = rear cranium (z = -0.54), 1 = broad muzzle front (z = +1.28)
    const z = mix(-0.54, 1.28, t)

    // Strong forward-projecting dragon snout (gentle 10° downward angle, NOT a drooping dog/wolf skull)
    const snoutSlope = smoothstep(0.35, 1.0, t) * 0.16
    const beakHook = smoothstep(0.92, 1.0, t) * 0.05
    const centerY = 0.18 - snoutSlope - beakHook

    // Broad skull & heavy wide crocodilian muzzle (never skinny or pinched!)
    const craniumFlare = Math.exp(-Math.pow((t - 0.28) * 4.2, 2)) * 0.14
    const nostrilBoss = Math.exp(-Math.pow((t - 0.86) * 10.5, 2)) * 0.055
    const tipRound = 1.0 - smoothstep(0.93, 1.0, t) * 0.42
    const halfW = (mix(0.56, 0.34, smoothstep(0.24, 0.90, t)) + craniumFlare + nostrilBoss) * tipRound

    // Deep, solid skull height so the upper jaw feels heavy and powerful
    const halfH = (mix(0.36, 0.19, smoothstep(0.26, 0.92, t)) + Math.exp(-Math.pow((t - 0.38) * 5.0, 2)) * 0.06) * tipRound

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)
      const absSin = Math.abs(sinT)

      // Broad, flat-topped, squared-off crocodilian-dragon cross-section
      const boxBlend = 0.56
      const rx = Math.sign(sinT) * mix(absSin, Math.pow(absSin, 0.52), boxBlend) * halfW
      let ry = Math.sign(cosT) * mix(Math.abs(cosT), Math.pow(Math.abs(cosT), 0.65), boxBlend) * halfH

      let px = rx
      let py = centerY + ry
      let ridge = 0.40
      let ao = 0.92

      // 1. Broad Armored Forehead, Sagittal Ridge & Hard Canthus Snout Edges
      if (cosT > 0.28) {
        // Subtle temporal depressions behind eyes
        const templeZone = smoothstep(0.04, 0.34, t) * (1 - smoothstep(0.38, 0.60, t))
        const templeDip = Math.exp(-Math.pow((absSin - 0.50) * 4.2, 2)) * templeZone
        py -= templeDip * 0.065

        // Central armored nasal bridge & dorsal ridge
        const nasalCrest = Math.exp(-absSin * absSin * 20.0) * smoothstep(0.20, 0.90, t)
        py += nasalCrest * 0.052
        ridge = Math.max(ridge, 0.46 + nasalCrest * 0.45)

        // Sharp crocodilian canthus edge separating broad flat snout top from vertical jaw walls
        const canthus = Math.exp(-Math.pow((absSin - 0.54) * 6.5, 2)) * smoothstep(0.42, 0.92, t)
        px += Math.sign(sinT) * canthus * 0.045
        py += canthus * 0.032
        ridge = Math.max(ridge, 0.48 + canthus * 0.44)
      }

      // 2. Heavy Protective Angular Brow Ridges overhanging ABOVE the eyes (t = 0.22..0.46)
      const browZ = Math.exp(-Math.pow((t - 0.34) * 8.2, 2))
      const browShelf = browZ * Math.exp(-Math.pow((absSin - 0.70) * 4.6, 2)) * smoothstep(0.05, 0.48, cosT)
      px += Math.sign(sinT) * browShelf * 0.165
      py += browShelf * 0.115
      // Angry inward scowl slope toward nose bridge
      py -= browZ * Math.exp(-Math.pow((absSin - 0.36) * 7.0, 2)) * smoothstep(0.1, 0.6, cosT) * 0.045
      ridge = Math.max(ridge, 0.50 + browShelf * 0.48)

      // 3. Deep Recessed Predator Eye Sockets RIGHT BENEATH the Heavy Brow Shields
      // Centered around t = 0.50 (z ~ 0.37) so eyes & slit pupils read 100% clearly at 0°!
      const eyeZ = Math.exp(-Math.pow((t - 0.50) * 8.0, 2))
      const eyeSocket = eyeZ * Math.exp(-Math.pow((cosT - 0.02) * 4.2, 2)) * smoothstep(0.48, 0.90, absSin)
      px -= Math.sign(sinT) * eyeSocket * 0.21
      py -= eyeSocket * 0.03
      ao *= 1.0 - eyeSocket * 0.94

      // 4. Heavy Cheek Plates & Powerful Jaw Hinge Structure (wide, layered, NOT hollow skull!)
      const cheekZ = Math.exp(-Math.pow((t - 0.32) * 5.8, 2))
      const cheekPlate = cheekZ * Math.exp(-Math.pow((cosT + 0.32) * 4.2, 2)) * smoothstep(0.62, 0.95, absSin)
      px += Math.sign(sinT) * cheekPlate * 0.14
      ridge = Math.max(ridge, 0.44 + cheekPlate * 0.44)

      // Subtle sculpted sub-jugal shadow crease (keeps broad powerful face without looking skeletal)
      const subJugal = smoothstep(0.38, 0.56, t) * (1 - smoothstep(0.66, 0.84, t))
      const subDip = subJugal * Math.exp(-Math.pow((cosT + 0.56) * 5.0, 2)) * smoothstep(0.50, 0.88, absSin)
      px -= Math.sign(sinT) * subDip * 0.032
      ao *= 1.0 - subDip * 0.34

      // 5. Two Clearly Visible Flared Dragon Nostrils near Front of Broad Muzzle (t = 0.82..0.93)
      const nosZ = Math.exp(-Math.pow((t - 0.86) * 18.0, 2))
      const nosRim = nosZ * Math.exp(-Math.pow((absSin - 0.58) * 5.5, 2)) * smoothstep(-0.05, 0.55, cosT)
      const nosPit = nosZ * Math.exp(-Math.pow((absSin - 0.55) * 9.5, 2)) * Math.exp(-Math.pow((cosT - 0.16) * 6.8, 2))
      px += Math.sign(sinT) * (nosRim * 0.072 - nosPit * 0.085)
      py += nosRim * 0.048 - nosPit * 0.030
      ao *= 1.0 - nosPit * 0.95
      ridge = Math.max(ridge, 0.46 + nosRim * 0.48)

      // 6. Sculpted Reptilian Upper Jawline, Vaulted Palate & Predatory Lip Contour
      if (cosT < -0.14) {
        // Carve recessed palate vault across the full mouth depth so upper jaw frames teeth cleanly
        const palateDepth = smoothstep(0.32, 0.56, t) * (1.0 - smoothstep(0.94, 1.0, t) * 0.72)
        const palateMask = smoothstep(-0.50, -0.90, cosT) * palateDepth
        py += palateMask * halfH * 0.46
        ao *= 1.0 - palateMask * 0.90

        // Crisp sinuous upper lip contour: slight arch over corner canine boss, curving down at corner & tip
        const lipZone = Math.exp(-Math.pow((cosT + 0.34) * 5.2, 2))
        const canineArch = Math.exp(-Math.pow((t - 0.84) * 14.0, 2)) * 0.022
        const cornerSlope = smoothstep(0.56, 0.24, t) * 0.085
        const premaxBeak = smoothstep(0.92, 1.0, t) * 0.028
        py += lipZone * (canineArch - cornerSlope - premaxBeak)
        px += Math.sign(sinT) * lipZone * smoothstep(0.45, 0.92, t) * 0.016
        ridge = Math.max(ridge, 0.52 + lipZone * 0.36)
      }

      // Keep front & lateral upper lip edge cleanly illuminated so mouth silhouette reads clearly
      if (t > 0.42 && cosT > -0.58 && cosT < -0.12) {
        ridge = Math.max(ridge, 0.58)
        ao = Math.max(ao, 0.82 * (1.0 - nosPit * 0.92))
      }

      // 7. Layered Reptilian Facial Armor Scales & Rugged Plates
      const [scaleH, scaleAO] = evaluateOsteodermScale(px, py, z, 5.4)
      const scaleBump = (scaleH - 0.45) * 0.016 * (1 - eyeSocket) * (1 - nosPit)
      px += Math.sign(sinT) * absSin * scaleBump
      py += cosT * scaleBump
      ridge = clamp(ridge * 0.64 + scaleH * 0.44, 0, 1)
      ao = clamp(ao * mix(0.48, 1.0, scaleAO), 0.05, 1.0)

      acc.positions.push(px, py, z)
      acc.normals.push(0, 1, 0)
      acc.partTypes.push(1)
      acc.ridgeWeights.push(ridge)
      acc.aoWeights.push(ao)
    }
  }

  for (let iz = 0; iz < zStations; iz++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseV + iz * ringV + j
      const b = baseV + (iz + 1) * ringV + j
      const c = baseV + (iz + 1) * ringV + (j + 1)
      const d = baseV + iz * ringV + (j + 1)
      acc.indices.push(a, b, d, b, c, d)
    }
  }

  // Cap front muzzle tip cleanly so the snout is solid (no hollow tube opening!)
  const noseTipIdx = acc.positions.length / 3
  acc.positions.push(0, 0.18 - 0.16 - 0.05, 1.31)
  acc.normals.push(0, 0, 1)
  acc.partTypes.push(1)
  acc.ridgeWeights.push(0.65)
  acc.aoWeights.push(0.88)
  const lastRing = baseV + zStations * ringV
  for (let j = 0; j < radialSegs; j++) {
    acc.indices.push(lastRing + j, noseTipIdx, lastRing + j + 1)
  }
}

/**
 * Builds the Strong, Heavy Crocodilian-Dragon Lower Jaw (Mandible)
 * with angular jaw ramus, clear separation from the neck, and defined open chin.
 */
function buildMandibleMesh(acc: MeshAccumulator): void {
  const zStations = 52
  const radialSegs = 56
  const baseV = acc.positions.length / 3
  const ringV = radialSegs + 1

  for (let iz = 0; iz <= zStations; iz++) {
    const t = iz / zStations // 0 = rear jaw ramus hinge (z = -0.14), 1 = broad armored chin (z = +1.18)
    const z = mix(-0.14, 1.18, t)

    // Slightly closed ~9° parted mandible (gentle closure from roaring opening)
    const jawDrop = smoothstep(0.05, 1.0, t) * 0.215
    const centerY = -0.082 - jawDrop

    const tipRound = 1.0 - smoothstep(0.91, 1.0, t) * 0.38
    // Broad sculpted mandible matching upper muzzle width cleanly
    const cornerFlare = Math.exp(-Math.pow((t - 0.24) * 6.0, 2)) * 0.045
    const halfW = (mix(0.47, 0.265, smoothstep(0.04, 0.91, t)) + cornerFlare) * tipRound
    const halfH = mix(0.16, 0.112, smoothstep(0.0, 0.92, t)) * tipRound

    for (let j = 0; j <= radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)
      const absSin = Math.abs(sinT)

      let px = Math.sign(sinT) * mix(absSin, Math.pow(absSin, 0.50), 0.56) * halfW
      let py = centerY + Math.sign(cosT) * mix(Math.abs(cosT), Math.pow(Math.abs(cosT), 0.66), 0.52) * halfH
      let ridge = 0.44
      let ao = 0.94

      // Recessed dark oral floor inside lower jaw behind the bright outer lower lip rim
      if (cosT > 0.22) {
        const floorMask = smoothstep(0.24, 0.72, cosT)
        py -= floorMask * halfH * 0.62
        ao *= 1.0 - floorMask * 0.94
      }

      // Crisp bright lower labial ridge framing the bottom edge of mouth opening
      const lowerLipBead = Math.exp(-Math.pow((cosT - 0.14) * 5.2, 2)) * smoothstep(0.32, 0.94, t)
      px += Math.sign(sinT) * lowerLipBead * 0.015
      py += lowerLipBead * 0.016
      ridge = Math.max(ridge, 0.48 + lowerLipBead * 0.40)

      // Sharp angular lower jawbone keel + chin armor plates; carve dark sub-mandibular shadow
      // beneath posterior jaw ramus so the mandible separates unmistakably from the neck column
      if (cosT < -0.14) {
        const jawKeel = Math.exp(-Math.pow((absSin - 0.64) * 4.4, 2))
        const chinShield = smoothstep(0.70, 0.96, t) * Math.exp(-absSin * absSin * 5.5)
        py -= jawKeel * 0.036 + chinShield * 0.024
        ridge = Math.max(ridge, 0.58 + jawKeel * 0.36 + chinShield * 0.28)

        // Sub-mandibular shadow trench under underside & throat junction
        const underShadow = smoothstep(-0.42, -0.88, cosT) * (1.0 - smoothstep(0.58, 0.92, t) * 0.65)
        ao *= 1.0 - underShadow * 0.78
      }

      const [scaleH, scaleAO] = evaluateOsteodermScale(px, py, z, 5.2)
      px += Math.sign(sinT) * absSin * (scaleH - 0.45) * 0.015
      py += cosT * (scaleH - 0.45) * 0.015
      ridge = clamp(ridge * 0.62 + scaleH * 0.44, 0, 1)
      ao = clamp(ao * mix(0.46, 1.0, scaleAO), 0.04, 1.0)

      acc.positions.push(px, py, z)
      acc.normals.push(0, 1, 0)
      acc.partTypes.push(1)
      acc.ridgeWeights.push(ridge)
      acc.aoWeights.push(ao)
    }
  }

  for (let iz = 0; iz < zStations; iz++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseV + iz * ringV + j
      const b = baseV + (iz + 1) * ringV + j
      const c = baseV + (iz + 1) * ringV + (j + 1)
      const d = baseV + iz * ringV + (j + 1)
      acc.indices.push(a, b, d, b, c, d)
    }
  }

  // Cap front chin tip cleanly
  const chinTipIdx = acc.positions.length / 3
  acc.positions.push(0, -0.082 - 0.215, 1.20)
  acc.normals.push(0, 0, 1)
  acc.partTypes.push(1)
  acc.ridgeWeights.push(0.66)
  acc.aoWeights.push(0.88)
  const lastJawRing = baseV + zStations * ringV
  for (let j = 0; j < radialSegs; j++) {
    acc.indices.push(lastJawRing + j, chinTipIdx, lastJawRing + j + 1)
  }
}

/**
 * Builds the Powerful Armored Neck, Broad Shoulders, Dorsal Spines & Folded Wings.
 */
function buildDragonNeckAndWingsMesh(acc: MeshAccumulator): void {
  const yStations = 56
  const radialSegs = 60
  const baseV = acc.positions.length / 3
  const ringV = radialSegs + 1

  for (let iy = 0; iy <= yStations; iy++) {
    const t = iy / yStations // 0 = skull base (y = +0.06), 1 = lower chest (y = -3.35)
    const y = mix(0.06, -3.35, t)
    const centerZ = -0.24 - Math.sin(t * Math.PI * 0.85) * 0.18 + smoothstep(0.55, 1.0, t) * 0.25

    // Broad muscular neck expanding strongly into heavy armored dragon shoulders
    const shoulderFlare = smoothstep(0.45, 0.95, t) * 0.58
    const halfW = mix(0.46, 0.78, t) + shoulderFlare
    const halfD = mix(0.48, 0.74, t) + shoulderFlare * 0.45

    for (let j = 0; j <= radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2
      const sinT = Math.sin(theta) // +X / -X
      const cosT = Math.cos(theta) // +Z front throat / -Z back spine

      let px = sinT * halfW
      let pz = centerZ + cosT * halfD
      let ridge = 0.34
      const ao = 0.94

      // Subtle central throat keel curve; bold interlocking dragon shields are sculpted per-particle
      const keel = Math.exp(-px * px * 12.0) * smoothstep(0.4, 0.95, cosT)
      pz += keel * 0.048
      ridge = clamp(ridge + keel * 0.16, 0, 1)

      acc.positions.push(px, y, pz)
      acc.normals.push(0, 0, 1)
      acc.partTypes.push(0)
      acc.ridgeWeights.push(ridge)
      acc.aoWeights.push(ao)
    }
  }

  for (let iy = 0; iy < yStations; iy++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseV + iy * ringV + j
      const b = baseV + (iy + 1) * ringV + j
      const c = baseV + (iy + 1) * ringV + (j + 1)
      const d = baseV + iy * ringV + (j + 1)
      acc.indices.push(a, b, d, b, c, d)
    }
  }

  // Dorsal spine blades down back of neck (tucked cleanly behind neck silhouette)
  for (let i = 0; i < 6; i++) {
    const f = i / 5
    const sy = mix(-0.18, -2.25, f)
    const sz = mix(-0.68, -1.04, f)
    addKeeledHorn(
      acc,
      [
        new THREE.Vector3(0, sy + 0.04, sz),
        new THREE.Vector3(0, sy - 0.05, sz - 0.22),
        new THREE.Vector3(0, sy - 0.14, sz - 0.42),
      ],
      0.082,
      0.008,
      10,
      8,
      0,
      2
    )
  }

  // Large imposing Western dragon wings behind the broad shoulders
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Vector3(side * 0.82, -1.78, -0.34)
    const elbow = new THREE.Vector3(side * 1.18, -1.16, -0.78)
    const wrist = new THREE.Vector3(side * 1.62, -0.06, -0.92)
    const claw = new THREE.Vector3(side * 1.78, 0.30, -1.04)
    const f1Tip = new THREE.Vector3(side * 2.18, -1.84, -1.16)
    const f2Tip = new THREE.Vector3(side * 1.82, -2.64, -1.06)
    const f3Tip = new THREE.Vector3(side * 1.28, -2.86, -0.92)
    const bodyAnchor = new THREE.Vector3(side * 0.88, -2.72, -0.44)

    addKeeledHorn(acc, [shoulder, elbow, wrist, claw], 0.135, 0.012, 12, 16, 0, 4)
    addKeeledHorn(acc, [wrist, new THREE.Vector3(side * 1.98, -0.92, -1.08), f1Tip], 0.068, 0.014, 10, 12, 0, 4)
    addKeeledHorn(acc, [wrist, new THREE.Vector3(side * 1.78, -1.36, -1.02), f2Tip], 0.060, 0.014, 10, 12, 0, 4)
    addKeeledHorn(acc, [wrist, new THREE.Vector3(side * 1.48, -1.52, -0.94), f3Tip], 0.054, 0.014, 10, 12, 0, 4)

    // Scalloped bat/dragon wing membranes (flip winding on right side so normals face +Z)
    const flip = side > 0
    addWingTriangle(acc, shoulder, wrist, f1Tip, 16, 16, 0.18, flip)
    addWingTriangle(acc, shoulder, f1Tip, f2Tip, 16, 16, 0.22, flip)
    addWingTriangle(acc, shoulder, f2Tip, f3Tip, 14, 14, 0.20, flip)
    addWingTriangle(acc, shoulder, f3Tip, bodyAnchor, 12, 12, 0.14, flip)
  }
}

/**
 * Deterministically permutes particle attributes in place so any prefix slice
 * drawn via BufferGeometry.setDrawRange(0, k) preserves uniform density across
 * the entire dragon anatomy without recreating buffers or causing regional gaps.
 */
function shuffleSampledParticles(
  count: number,
  positions: Float32Array,
  sampleNormals: Float32Array,
  seeds: Float32Array,
  details: Float32Array,
  scaleInfos: Float32Array
) {
  let state = 0x9e3779b9
  const nextRand = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1))
    if (i === j) continue

    const i3 = i * 3
    const j3 = j * 3
    for (let k = 0; k < 3; k++) {
      const tp = positions[i3 + k]
      positions[i3 + k] = positions[j3 + k]
      positions[j3 + k] = tp

      const tn = sampleNormals[i3 + k]
      sampleNormals[i3 + k] = sampleNormals[j3 + k]
      sampleNormals[j3 + k] = tn
    }

    const ts = seeds[i]
    seeds[i] = seeds[j]
    seeds[j] = ts

    const i4 = i * 4
    const j4 = j * 4
    for (let k = 0; k < 4; k++) {
      const td = details[i4 + k]
      details[i4 + k] = details[j4 + k]
      details[j4 + k] = td
    }

    const i2 = i * 2
    const j2 = j * 2
    for (let k = 0; k < 2; k++) {
      const tsi = scaleInfos[i2 + k]
      scaleInfos[i2 + k] = scaleInfos[j2 + k]
      scaleInfos[j2 + k] = tsi
    }
  }
}

function sampleAccumulatorToParticles(
  acc: MeshAccumulator,
  count: number,
  weightBoostFn?: (cx: number, cy: number, cz: number, partType: number) => number
): ParticleLayerData {
  const triCount = acc.indices.length / 3
  const cdf = new Float64Array(triCount)
  let totalWeight = 0

  const pA = new THREE.Vector3()
  const pB = new THREE.Vector3()
  const pC = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()

  for (let i = 0; i < triCount; i++) {
    const ia = acc.indices[i * 3]
    const ib = acc.indices[i * 3 + 1]
    const ic = acc.indices[i * 3 + 2]

    pA.set(acc.positions[ia * 3], acc.positions[ia * 3 + 1], acc.positions[ia * 3 + 2])
    pB.set(acc.positions[ib * 3], acc.positions[ib * 3 + 1], acc.positions[ib * 3 + 2])
    pC.set(acc.positions[ic * 3], acc.positions[ic * 3 + 1], acc.positions[ic * 3 + 2])

    e1.subVectors(pB, pA)
    e2.subVectors(pC, pA)
    const area = e1.cross(e2).length() * 0.5
    const pt = acc.partTypes[ia]
    const boost = weightBoostFn
      ? weightBoostFn((pA.x + pB.x + pC.x) / 3, (pA.y + pB.y + pC.y) / 3, (pA.z + pB.z + pC.z) / 3, pt)
      : 1.0

    totalWeight += area * boost
    cdf[i] = totalWeight
  }

  const positions = new Float32Array(count * 3)
  const sampleNormals = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const details = new Float32Array(count * 4)
  const scaleInfos = new Float32Array(count * 2)

  for (let s = 0; s < count; s++) {
    const r = ((s + Math.random()) / count) * totalWeight
    let lo = 0
    let hi = triCount - 1
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (cdf[mid] < r) lo = mid + 1
      else hi = mid
    }

    let ia = acc.indices[lo * 3]
    let ib = acc.indices[lo * 3 + 1]
    let ic = acc.indices[lo * 3 + 2]

    let u = 0
    let v = 0
    let w = 1
    let px = 0
    let py = 0
    let pz = 0
    let nx = 0
    let ny = 0
    let nz = 1
    let pt = acc.partTypes[ia]
    let ridge = 0.4
    let ao = 0.9
    let scaleEval: ReturnType<typeof evaluateLayeredDragonScale> = null

    for (let attempt = 0; attempt < 14; attempt++) {
      u = Math.random()
      v = Math.random()
      if (u + v > 1) {
        u = 1 - u
        v = 1 - v
      }
      w = 1 - u - v
      px = w * acc.positions[ia * 3] + u * acc.positions[ib * 3] + v * acc.positions[ic * 3]
      py =
        w * acc.positions[ia * 3 + 1] +
        u * acc.positions[ib * 3 + 1] +
        v * acc.positions[ic * 3 + 1]
      pz =
        w * acc.positions[ia * 3 + 2] +
        u * acc.positions[ib * 3 + 2] +
        v * acc.positions[ic * 3 + 2]

      pt = acc.partTypes[ia]
      ridge = w * acc.ridgeWeights[ia] + u * acc.ridgeWeights[ib] + v * acc.ridgeWeights[ic]
      ao = w * acc.aoWeights[ia] + u * acc.aoWeights[ib] + v * acc.aoWeights[ic]

      const regionPass = !weightBoostFn || weightBoostFn(px, py, pz, pt) > 0
      if (regionPass) {
        scaleEval = ao > 0.16 ? evaluateLayeredDragonScale(px, py, pz, pt) : null
        if (!scaleEval || Math.random() <= scaleEval.result.keepProb) {
          break
        }
        // Stay on the same triangle for several attempts so seam rejection concentrates
        // particles right onto neighboring scale plates rather than redistributing to wings/back
        if (attempt < 9) continue
      }

      const rRetry = Math.random() * totalWeight
      let lo2 = 0
      let hi2 = triCount - 1
      while (lo2 < hi2) {
        const mid2 = (lo2 + hi2) >>> 1
        if (cdf[mid2] < rRetry) lo2 = mid2 + 1
        else hi2 = mid2
      }
      ia = acc.indices[lo2 * 3]
      ib = acc.indices[lo2 * 3 + 1]
      ic = acc.indices[lo2 * 3 + 2]
    }

    nx = w * acc.normals[ia * 3] + u * acc.normals[ib * 3] + v * acc.normals[ic * 3]
    ny = w * acc.normals[ia * 3 + 1] + u * acc.normals[ib * 3 + 1] + v * acc.normals[ic * 3 + 1]
    nz = w * acc.normals[ia * 3 + 2] + u * acc.normals[ib * 3 + 2] + v * acc.normals[ic * 3 + 2]
    const nLen = Math.hypot(nx, ny, nz) || 1
    nx /= nLen
    ny /= nLen
    nz /= nLen

    let edgeMask = 0.0
    let scalePhase = hash3(px * 4.1, py * 4.1, pz * 4.1)
    if (scaleEval) {
      const sc = scaleEval.result
      // Sculpt 3D overlapping relief and curved per-scale lighting slope
      px += nx * sc.lift * scaleEval.liftScale
      py += ny * sc.lift * scaleEval.liftScale
      pz += nz * sc.lift * scaleEval.liftScale

      nx += (scaleEval.tX[0] * sc.dU + scaleEval.tY[0] * sc.dV) * 0.42
      ny += (scaleEval.tX[1] * sc.dU + scaleEval.tY[1] * sc.dV) * 0.42
      nz += (scaleEval.tX[2] * sc.dU + scaleEval.tY[2] * sc.dV) * 0.42
      const snLen = Math.hypot(nx, ny, nz) || 1
      nx /= snLen
      ny /= snLen
      nz /= snLen

      ridge = clamp(ridge * 0.28 + sc.ridge * 0.78, 0, 1)
      ao = clamp(ao * mix(0.14, 1.0, sc.ao), 0.02, 1.0)
      edgeMask = sc.edgeMask
      scalePhase = sc.phase
    }

    const i3 = s * 3
    positions[i3] = px
    positions[i3 + 1] = py
    positions[i3 + 2] = pz

    sampleNormals[i3] = nx
    sampleNormals[i3 + 1] = ny
    sampleNormals[i3 + 2] = nz

    seeds[s] = Math.random()

    const i4 = s * 4
    details[i4] = ridge
    details[i4 + 1] = pt === 3 ? 0.96 : pt === 2 ? 0.72 : pt === 4 ? 0.28 : 0.40
    details[i4 + 2] = ao
    details[i4 + 3] = hash3(px * 15.1, py * 19.3, pz * 17.7)

    const i2 = s * 2
    scaleInfos[i2] = scalePhase
    scaleInfos[i2 + 1] = edgeMask
  }

  shuffleSampledParticles(count, positions, sampleNormals, seeds, details, scaleInfos)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aNormal', new THREE.BufferAttribute(sampleNormals, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geometry.setAttribute('aDetail', new THREE.BufferAttribute(details, 4))
  geometry.setAttribute('aScaleInfo', new THREE.BufferAttribute(scaleInfos, 2))
  geometry.computeBoundingSphere()

  return { geometry, count }
}

/**
 * Builds subtle golden ember rim particles around the eye sockets and brow ridges
 * (strictly outside the eyeball opening so the irises and pupils remain crystal clear).
 */
function createDragonEyesGeometry(eyeParticleCount = 640): THREE.BufferGeometry {
  const positions = new Float32Array(eyeParticleCount * 3)
  const eyeSides = new Float32Array(eyeParticleCount)
  const eyeSlits = new Float32Array(eyeParticleCount)
  const seeds = new Float32Array(eyeParticleCount)

  const half = eyeParticleCount >>> 1
  for (let i = 0; i < eyeParticleCount; i++) {
    const side = i < half ? -1 : 1
    // Sample ONLY the outer brow-ridge & lower-lid rim contour outside the eye opening
    const u = (Math.random() - 0.5) * 2.0
    const isUpper = Math.random() < 0.62
    const env = Math.pow(Math.max(0.03, 1 - u * u), 0.65)
    const lx = u * 0.168
    const ly = isUpper
      ? env * (0.084 + Math.random() * 0.022)
      : -env * (0.078 + Math.random() * 0.020)
    const lz = (1 - u * u * 0.52) * 0.064 + 0.008

    const yawIn = side * -0.18
    const cyIn = Math.cos(yawIn)
    const syIn = Math.sin(yawIn)
    const yx = lx * cyIn + lz * syIn
    const yz = -lx * syIn + lz * cyIn

    const tilt = side * 0.30
    const cosT = Math.cos(tilt)
    const sinT = Math.sin(tilt)
    const rotLx = yx * cosT - ly * sinT
    const rotLy = yx * sinT + ly * cosT

    positions[i * 3] = side * 0.438 + rotLx
    positions[i * 3 + 1] = 0.264 + rotLy
    positions[i * 3 + 2] = 0.560 + yz

    eyeSides[i] = side
    eyeSlits[i] = isUpper ? 0.95 : 0.78
    seeds[i] = Math.random()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aSide', new THREE.BufferAttribute(eyeSides, 1))
  geo.setAttribute('aSlit', new THREE.BufferAttribute(eyeSlits, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geo.computeBoundingSphere()
  return geo
}

/**
 * Builds two symmetrical elongated almond-shaped 3D Dragon Eyeballs positioned
 * slightly forward on both sides of the upper snout with clean curved UVs.
 */
function createEyeballMeshGeometry(): THREE.BufferGeometry {
  const acc = {
    positions: [] as number[],
    normals: [] as number[],
    uvs: [] as number[],
    indices: [] as number[],
  }

  const segU = 40
  const segV = 28

  for (const side of [-1, 1]) {
    const baseV = acc.positions.length / 3
    const tilt = side * 0.30 // Fierce inward-angled predator slant
    const cosT = Math.cos(tilt)
    const sinT = Math.sin(tilt)
    const yawIn = side * -0.18 // Face slightly forward toward viewer
    const cyIn = Math.cos(yawIn)
    const syIn = Math.sin(yawIn)

    const cx = side * 0.438
    const cy = 0.264
    const cz = 0.560

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = (iv / segV) * 2 - 1 // -1..1 bottom to top
      for (let iu = 0; iu <= segU; iu++) {
        const uNorm = (iu / segU) * 2 - 1 // -1..1 left to right
        // Natural anatomical reptilian almond aperture with slight inner tear-duct taper
        const env = Math.pow(Math.max(0.01, 1 - uNorm * uNorm), 0.64)
        const innerDip = smoothstep(0.35, 1.0, -uNorm * side) * 0.007

        const lx = uNorm * 0.138
        const ly = vNorm * env * 0.056 - innerDip * (1 - Math.abs(vNorm) * 0.4)
        const lz = Math.sqrt(Math.max(0.0, 1 - uNorm * uNorm * 0.56 - vNorm * vNorm * 0.36)) * 0.074

        // Apply slight inward forward-facing yaw then predator slant tilt
        const yx = lx * cyIn + lz * syIn
        const yz = -lx * syIn + lz * cyIn
        const rotX = yx * cosT - ly * sinT
        const rotY = yx * sinT + ly * cosT

        acc.positions.push(cx + rotX, cy + rotY, cz + yz)
        const nLen = Math.hypot(rotX * 0.55, rotY * 1.15, yz * 1.55) || 1
        acc.normals.push((rotX * 0.55) / nLen, (rotY * 1.15) / nLen, (yz * 1.55) / nLen)
        acc.uvs.push(uNorm * 0.5 + 0.5, vNorm * 0.5 + 0.5)
      }
    }

    const row = segU + 1
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = baseV + iv * row + iu
        const b = baseV + iv * row + iu + 1
        const c = baseV + (iv + 1) * row + iu + 1
        const d = baseV + (iv + 1) * row + iu
        acc.indices.push(a, b, c, a, c, d)
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uvs, 2))
  geo.setIndex(acc.indices)
  geo.computeBoundingSphere()
  return geo
}

/**
 * Builds dark recessed eye socket bowls and anatomically sculpted scaly upper & lower
 * eyelids with periorbital fold geometry and vertex weights for natural blinking.
 */
function createEyelidMeshGeometry(): THREE.BufferGeometry {
  const acc = createAcc()
  const lidWeights: number[] = []
  const lidUvs: number[] = []

  const pushMeta = (weight: number, u: number, v: number) => {
    lidWeights.push(weight)
    lidUvs.push(u, v)
  }

  for (const side of [-1, 1]) {
    const tilt = side * 0.30
    const cosT = Math.cos(tilt)
    const sinT = Math.sin(tilt)
    const yawIn = side * -0.18
    const cyIn = Math.cos(yawIn)
    const syIn = Math.sin(yawIn)

    const cx = side * 0.438
    const cy = 0.264
    const cz = 0.558

    const toWorld = (lx: number, ly: number, lz: number) => {
      const yx = lx * cyIn + lz * syIn
      const yz = -lx * syIn + lz * cyIn
      return new THREE.Vector3(cx + yx * cosT - ly * sinT, cy + yx * sinT + ly * cosT, cz + yz)
    }

    // 1. Deep recessed dark orbital socket bowl behind & around the eye
    const ringSegs = 32
    const socketCenterIdx = acc.positions.length / 3
    const centerPt = toWorld(0, 0, -0.018)
    acc.positions.push(centerPt.x, centerPt.y, centerPt.z)
    acc.normals.push(0, 0, 1)
    acc.partTypes.push(0)
    acc.ridgeWeights.push(0.0)
    acc.aoWeights.push(0.05)
    pushMeta(0, 0.5, 0.5)

    const socketBase = acc.positions.length / 3
    for (let i = 0; i <= ringSegs; i++) {
      const th = (i / ringSegs) * Math.PI * 2
      const u = Math.cos(th)
      const v = Math.sin(th)
      const env = Math.pow(Math.max(0.02, 1 - u * u), 0.62)
      const pt = toWorld(u * 0.168, v * env * 0.086, 0.032)
      acc.positions.push(pt.x, pt.y, pt.z)
      acc.normals.push(0, 0, 1)
      acc.partTypes.push(0)
      acc.ridgeWeights.push(0.1)
      acc.aoWeights.push(0.1)
      pushMeta(0, u * 0.5 + 0.5, v * 0.5 + 0.5)
    }
    for (let i = 0; i < ringSegs; i++) {
      acc.indices.push(socketCenterIdx, socketBase + i, socketBase + i + 1)
    }

    // 2. Sculpted multi-fold upper & lower scaly eyelids hugging the almond aperture
    const buildLidStrip = (isUpper: boolean) => {
      const uSteps = 26
      const vSteps = 5 // Cross-section wrap: 0 = inner socket margin -> 2 = lid lip -> 5 = outer orbital fold
      const baseIdx = acc.positions.length / 3
      const partVal = isUpper ? 1 : 2

      for (let iv = 0; iv <= vSteps; iv++) {
        const s = iv / vSteps // 0 (inner socket edge) .. 1 (outer periorbital fold)
        for (let iu = 0; iu <= uSteps; iu++) {
          const uNorm = (iu / uSteps) * 2 - 1
          const env = Math.pow(Math.max(0.02, 1 - uNorm * uNorm), 0.64)
          const innerScowl = isUpper ? smoothstep(0.15, -0.95, uNorm * side) * 0.015 : 0
          const innerDip = smoothstep(0.35, 1.0, -uNorm * side) * 0.007

          const lx = uNorm * 0.152
          const baseMarginY = isUpper
            ? env * 0.052 + 0.008 - innerScowl - innerDip * 0.6
            : -env * 0.052 - 0.008 - innerDip * 0.5
          const foldOffset = isUpper
            ? smoothstep(0.12, 1.0, s) * env * 0.034
            : -smoothstep(0.12, 1.0, s) * env * 0.028

          // Thick rounded lid lip around s = 0.25..0.55 bulging cleanly over eyeball margin
          const lipBulge = Math.sin(clamp(s * 1.15, 0, 1) * Math.PI) * (isUpper ? 0.020 : 0.016) * env
          const zBack = (1 - uNorm * uNorm * 0.52) * 0.068 + (isUpper ? 0.014 : 0.010)
          const lz = zBack + lipBulge - smoothstep(0.65, 1.0, s) * 0.014 - (s < 0.15 ? 0.012 : 0)

          const pt = toWorld(lx, baseMarginY + foldOffset, lz)
          acc.positions.push(pt.x, pt.y, pt.z)
          acc.normals.push(0, 0, 1)
          acc.partTypes.push(partVal)
          acc.ridgeWeights.push(0.7)
          acc.aoWeights.push(0.85)

          // Weight peaks along inner movable lid margin (s <= 0.55), tapering smoothly at fixed corners
          const blinkBand = env * (1.0 - smoothstep(0.45, 0.98, s))
          const weight = isUpper ? blinkBand : -blinkBand * 0.30
          pushMeta(weight, iu / uSteps, s)
        }
      }

      const row = uSteps + 1
      for (let iv = 0; iv < vSteps; iv++) {
        for (let iu = 0; iu < uSteps; iu++) {
          const a = baseIdx + iv * row + iu
          const b = baseIdx + iv * row + iu + 1
          const c = baseIdx + (iv + 1) * row + iu + 1
          const d = baseIdx + (iv + 1) * row + iu
          if (isUpper) acc.indices.push(a, d, c, a, c, b)
          else acc.indices.push(a, b, c, a, c, d)
        }
      }
    }

    buildLidStrip(true)
    buildLidStrip(false)
  }

  recomputeNormals(acc)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(lidUvs, 2))
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(acc.partTypes, 1))
  geo.setAttribute('aLidWeight', new THREE.Float32BufferAttribute(lidWeights, 1))
  geo.setIndex(acc.indices)
  geo.computeBoundingSphere()
  return geo
}

/** Shared curved dental arch coordinates for gum collars and tooth roots (single source of truth). */
function getDentalArchPoint(normX: number, isUpper: boolean): { x: number; y: number; z: number; sinA: number; cosA: number } {
  const angle = normX * Math.PI * 0.48
  const sinA = Math.sin(angle)
  const cosA = Math.cos(angle)
  const x = sinA * (isUpper ? 0.285 : 0.245)
  const z = (isUpper ? 0.72 : 0.67) + cosA * (isUpper ? 0.42 : 0.415)
  const tProg = clamp((z - (isUpper ? 0.72 : 0.67)) / (isUpper ? 0.42 : 0.415), 0, 1)
  const y = isUpper
    ? mix(-0.088, -0.106, tProg)
    : mix(-0.205, -0.278, Math.pow(tProg, 1.06))
  return { x, y, z, sinA, cosA }
}

/**
 * Builds the Sculpted 3D Dark Interior Mouth Cavity and Restrained Upper/Lower Gum Arches
 * nestled inside the open maxilla and mandible so fangs embed organically without gaps.
 */
function createMouthCavityGeometry(): THREE.BufferGeometry {
  const zStations = 26
  const radialSegs = 32
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const gumFlags: number[] = []
  const indices: number[] = []
  const ringV = radialSegs + 1

  // 1. Interior dark throat & oral vault spanning cleanly behind teeth right to z = 1.125
  for (let iz = 0; iz <= zStations; iz++) {
    const t = iz / zStations // 0 = throat back (z = 0.24), 1 = recessed inner gumline (z = 1.125)
    const z = mix(0.24, 1.125, t)
    const topY = mix(-0.075, -0.102, t)
    const botY = mix(-0.155, -0.268, Math.pow(t, 1.05))
    const cy = (topY + botY) * 0.5
    const halfH = Math.max(0.038, (topY - botY) * 0.5)
    const halfW = mix(0.29, 0.15, smoothstep(0.0, 1.0, t))

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs
      const theta = u * Math.PI * 2
      const sinT = Math.sin(theta)
      const cosT = Math.cos(theta)
      const px = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.72) * halfW
      const py = cy + cosT * halfH
      positions.push(px, py, z)
      normals.push(-sinT, -cosT, 0)
      uvs.push(u, t)
      const anteriorGum = smoothstep(0.55, 0.96, t) * smoothstep(0.62, 0.94, Math.abs(cosT))
      gumFlags.push(anteriorGum * 0.45)
    }
  }

  for (let iz = 0; iz < zStations; iz++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = iz * ringV + j
      const b = (iz + 1) * ringV + j
      const c = (iz + 1) * ringV + (j + 1)
      const d = iz * ringV + (j + 1)
      indices.push(a, d, b, b, d, c)
    }
  }

  // Dark back throat cap at iz = 0
  const backCenterIdx = positions.length / 3
  positions.push(0, -0.13, 0.24)
  normals.push(0, 0, 1)
  uvs.push(0.5, 0)
  gumFlags.push(0)
  for (let j = 0; j < radialSegs; j++) {
    indices.push(backCenterIdx, j, j + 1)
  }

  // 2. Sculpted Restrained Upper & Lower Gum Arches derived from shared arch curve
  const addGumArch = (isUpper: boolean) => {
    const sSteps = 26
    const cSteps = 10
    const startV = positions.length / 3
    const ringC = cSteps + 1

    for (let is = 0; is <= sSteps; is++) {
      const normX = (is / sSteps) * 2.0 - 1.0 // -1..+1 across horseshoe arch
      const pt = getDentalArchPoint(normX, isUpper)
      const tubeR = isUpper ? 0.025 : 0.021
      for (let jc = 0; jc <= cSteps; jc++) {
        const phi = (jc / cSteps) * Math.PI * 2
        const cosP = Math.cos(phi)
        const sinP = Math.sin(phi)
        const px = pt.x + pt.sinA * cosP * tubeR
        const pz = pt.z + pt.cosA * cosP * tubeR
        const py = pt.y + sinP * (tubeR * 0.85)
        positions.push(px, py, pz)
        normals.push(pt.sinA * cosP, sinP, pt.cosA * cosP)
        uvs.push((normX + 1) * 0.5, jc / cSteps)
        gumFlags.push(1.0)
      }
    }

    for (let is = 0; is < sSteps; is++) {
      for (let jc = 0; jc < cSteps; jc++) {
        const a = startV + is * ringC + jc
        const b = startV + (is + 1) * ringC + jc
        const c = startV + (is + 1) * ringC + (jc + 1)
        const d = startV + is * ringC + (jc + 1)
        indices.push(a, b, d, b, c, d)
      }
    }
  }

  addGumArch(true)
  addGumArch(false)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('aGum', new THREE.Float32BufferAttribute(gumFlags, 1))
  geo.setIndex(indices)
  geo.computeBoundingSphere()
  return geo
}

/**
 * Builds symmetrical, naturally spaced, moderately sized conical Dragon Teeth & Fangs
 * partially embedded into the sculpted upper and lower gum arches.
 */
function createTeethMeshGeometry(): THREE.BufferGeometry {
  const acc = createAcc()
  const uvs: number[] = []
  const seamPairs: Array<[number, number]> = []

  const addTooth = (
    base: THREE.Vector3,
    mid: THREE.Vector3,
    tip: THREE.Vector3,
    baseRadius: number,
    widthScale = 0.86
  ) => {
    const curve = new THREE.CatmullRomCurve3([base, mid, tip])
    const rSegs = 14
    const tSegs = 12
    const baseV = acc.positions.length / 3
    const ringV = rSegs + 1

    let prevUp = new THREE.Vector3(0, 0, 1)
    for (let i = 0; i <= tSegs; i++) {
      const t = i / tSegs
      const c = curve.getPointAt(t)
      const f = curve.getTangentAt(t).normalize()
      let right = new THREE.Vector3().crossVectors(f, prevUp)
      if (right.lengthSq() < 1e-5) right = new THREE.Vector3(1, 0, 0)
      else right.normalize()
      const up = new THREE.Vector3().crossVectors(right, f).normalize()
      prevUp = up

      const taper = Math.pow(Math.max(0.0, 1.0 - t), 0.68)
      const r = mix(0.001, baseRadius, taper)
      for (let j = 0; j <= rSegs; j++) {
        const theta = (j / rSegs) * Math.PI * 2
        const cosT = Math.cos(theta)
        const sinT = Math.sin(theta)
        const ovalKeel = 1.0 + 0.08 * Math.cos(theta * 2.0)
        const lx = cosT * r * widthScale
        const ly = sinT * r * 1.06 * ovalKeel
        const wp = c.clone().addScaledVector(right, lx).addScaledVector(up, ly)
        acc.positions.push(wp.x, wp.y, wp.z)
        acc.normals.push(0, 1, 0)
        acc.partTypes.push(3)
        acc.ridgeWeights.push(t)
        acc.aoWeights.push(1.0)
        uvs.push(j / rSegs, t)
      }
      seamPairs.push([baseV + i * ringV, baseV + i * ringV + rSegs])
    }

    for (let i = 0; i < tSegs; i++) {
      for (let j = 0; j < rSegs; j++) {
        const a = baseV + i * ringV + j
        const b = baseV + (i + 1) * ringV + j
        const c = baseV + (i + 1) * ringV + (j + 1)
        const d = baseV + i * ringV + (j + 1)
        acc.indices.push(a, b, d, b, c, d)
      }
    }

    const tipIdx = acc.positions.length / 3
    acc.positions.push(tip.x, tip.y, tip.z)
    acc.normals.push(0, 1, 0)
    acc.partTypes.push(3)
    acc.ridgeWeights.push(1.0)
    acc.aoWeights.push(1.0)
    uvs.push(0.5, 1.0)
    const lastRing = baseV + tSegs * ringV
    for (let j = 0; j < rSegs; j++) {
      acc.indices.push(lastRing + j, tipIdx, lastRing + j + 1)
    }
  }

  const addArchTooth = (
    normX: number,
    isUpper: boolean,
    length: number,
    inwardPull: number,
    backPull: number,
    baseRadius: number
  ) => {
    const root = getDentalArchPoint(normX, isUpper)
    const dirY = isUpper ? -1 : 1
    const baseY = root.y - dirY * 0.006 // Partially embedded inside sculpted gum ridge
    const base = new THREE.Vector3(root.x, baseY, root.z)
    const mid = new THREE.Vector3(
      root.x - Math.sign(root.x) * inwardPull * 0.35,
      baseY + dirY * (length * 0.54),
      root.z + 0.004 - backPull * 0.22
    )
    const tip = new THREE.Vector3(
      root.x - Math.sign(root.x) * inwardPull,
      baseY + dirY * length,
      root.z - backPull
    )
    addTooth(base, mid, tip, baseRadius, 0.84)
  }

  const upperSpecs: Array<[number, number, number, number, number]> = [
    [0.14, 0.078, 0.005, 0.015, 0.0140], // Central incisor
    [0.36, 0.074, 0.006, 0.016, 0.0132], // Lateral incisor
    [0.58, 0.132, 0.014, 0.024, 0.0218], // Prominent corner canine fang
    [0.84, 0.084, 0.009, 0.018, 0.0150], // Posterior maxillary fang
  ]

  const lowerSpecs: Array<[number, number, number, number, number]> = [
    [0.08, 0.058, 0.002, 0.012, 0.0108], // Inner lower incisor
    [0.26, 0.060, 0.004, 0.013, 0.0114], // Mid interlocking lower tooth
    [0.46, 0.074, 0.007, 0.015, 0.0140], // Lower canine fang inside upper corner fang
    [0.72, 0.062, 0.006, 0.014, 0.0112], // Posterior mandibular tooth
  ]

  for (const side of [-1, 1]) {
    for (const [nx, len, inPull, bkPull, rad] of upperSpecs) {
      addArchTooth(side * nx, true, len, inPull, bkPull, rad)
    }
    for (const [nx, len, inPull, bkPull, rad] of lowerSpecs) {
      addArchTooth(side * nx, false, len, inPull, bkPull, rad)
    }
  }

  recomputeNormals(acc)
  // Weld radial seam normals so each tooth shades smoothly across 360 degrees
  for (const [ia, ib] of seamPairs) {
    const a = ia * 3
    const b = ib * 3
    const nx = acc.normals[a] + acc.normals[b]
    const ny = acc.normals[a + 1] + acc.normals[b + 1]
    const nz = acc.normals[a + 2] + acc.normals[b + 2]
    const len = Math.hypot(nx, ny, nz) || 1
    acc.normals[a] = acc.normals[b] = nx / len
    acc.normals[a + 1] = acc.normals[b + 1] = ny / len
    acc.normals[a + 2] = acc.normals[b + 2] = nz / len
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(acc.indices)
  geo.computeBoundingSphere()
  return geo
}

/**
 * Lightweight low-poly convex proxy hull matching the dragon head, muzzle, jaw & major horns
 * so per-frame pointer raycasting runs ~60x faster than intersecting 15k sculpted triangles.
 */
function createRaycastProxyGeometry(): THREE.BufferGeometry {
  const hull = new THREE.SphereGeometry(0.92, 12, 10)
  hull.scale(0.84, 0.96, 1.05)
  hull.translate(0, 0.08, 0.28)
  hull.computeBoundingSphere()
  return hull
}

/**
 * Generates the sculpted Polygonal Western Fantasy Dragon Geometry Bundle
 * with Hybrid 3D Geometry for Eyes, Eyelids, Mouth Cavity & Teeth + Purple Particles.
 */
export function createDragonGeometry(totalParticles = 60000, emberCount = 540): DragonGeometryBundle {
  const headAcc = createAcc()
  buildDragonSkullMesh(headAcc)
  buildMandibleMesh(headAcc)

  for (const side of [-1, 1]) {
    // Keep existing major backward-sweeping horns
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.34, 0.36, -0.06),
        new THREE.Vector3(side * 0.58, 0.54, -0.36),
        new THREE.Vector3(side * 0.88, 0.78, -0.74),
        new THREE.Vector3(side * 1.08, 1.08, -1.04),
        new THREE.Vector3(side * 1.04, 1.38, -1.20),
      ],
      0.168, 0.014, 16, 28, 44.0, 2, 0.72
    )

    // Temple & postorbital horns
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.48, 0.22, -0.12),
        new THREE.Vector3(side * 0.76, 0.34, -0.44),
        new THREE.Vector3(side * 0.98, 0.52, -0.76),
        new THREE.Vector3(side * 1.08, 0.76, -0.94),
      ],
      0.108, 0.010, 14, 18, 32.0, 2, 0.75
    )

    // Brow spikes above each outer eye crest
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.44, 0.34, 0.14),
        new THREE.Vector3(side * 0.58, 0.44, -0.04),
        new THREE.Vector3(side * 0.68, 0.52, -0.20),
      ],
      0.056, 0.007, 10, 8, 0, 2
    )

    // Temple cluster spike
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.52, 0.16, 0.02),
        new THREE.Vector3(side * 0.70, 0.20, -0.18),
        new THREE.Vector3(side * 0.84, 0.25, -0.36),
      ],
      0.064, 0.008, 10, 8, 0, 2
    )

    // Layered cheek & jawline armor spikes
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.54, 0.04, -0.02),
        new THREE.Vector3(side * 0.78, 0.06, -0.26),
        new THREE.Vector3(side * 0.98, 0.10, -0.48),
      ],
      0.095, 0.010, 12, 10, 0, 2
    )
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.52, -0.12, -0.04),
        new THREE.Vector3(side * 0.74, -0.16, -0.26),
        new THREE.Vector3(side * 0.92, -0.19, -0.46),
      ],
      0.090, 0.010, 12, 10, 0, 2
    )
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.44, -0.235, -0.04),
        new THREE.Vector3(side * 0.62, -0.31, -0.24),
        new THREE.Vector3(side * 0.78, -0.37, -0.40),
      ],
      0.082, 0.010, 10, 8, 0, 2
    )
    addKeeledHorn(
      headAcc,
      [
        new THREE.Vector3(side * 0.22, -0.28, 0.62),
        new THREE.Vector3(side * 0.25, -0.38, 0.46),
        new THREE.Vector3(side * 0.28, -0.46, 0.30),
      ],
      0.052, 0.008, 8, 6, 0, 2
    )
  }

  // Central nasal horn crest & skull crown spikes
  addKeeledHorn(
    headAcc,
    [
      new THREE.Vector3(0, 0.10, 0.94),
      new THREE.Vector3(0, 0.22, 0.78),
      new THREE.Vector3(0, 0.31, 0.60),
    ],
    0.054, 0.008, 10, 8, 0, 2
  )
  addKeeledHorn(
    headAcc,
    [
      new THREE.Vector3(0, 0.42, 0.02),
      new THREE.Vector3(0, 0.60, -0.18),
      new THREE.Vector3(0, 0.76, -0.36),
    ],
    0.068, 0.008, 10, 8, 0, 2
  )
  addKeeledHorn(
    headAcc,
    [
      new THREE.Vector3(0, -0.30, 0.92),
      new THREE.Vector3(0, -0.42, 0.74),
      new THREE.Vector3(0, -0.52, 0.56),
    ],
    0.056, 0.008, 10, 8, 0, 2
  )

  recomputeNormals(headAcc)

  const bodyAcc = createAcc()
  buildDragonNeckAndWingsMesh(bodyAcc)
  recomputeNormals(bodyAcc)

  const headCount = Math.round(totalParticles * 0.56)
  const bodyCount = totalParticles - headCount

  const head = sampleAccumulatorToParticles(headAcc, headCount, (x, y, z, pt) => {
    // Keep facial particles strictly out of the eye opening & line-of-sight corridor
    // so the glowing iris, vertical black pupil, and sculpted eyelids are never obscured
    const ax = Math.abs(x)
    if (ax > 0.285 && ax < 0.59 && y > 0.185 && y < 0.345 && z > 0.40 && z < 0.80) {
      return 0.0
    }
    // Keep oral interior & dental arch clear of random stray fuzz so teeth & gums read crisply
    if (pt === 1 && z > 0.44 && z < 1.13) {
      const mProg = clamp((z - 0.44) / 0.69, 0, 1)
      const innerHalfW = mix(0.25, 0.145, mProg)
      const mouthTop = mix(-0.085, -0.114, mProg)
      const mouthBot = mix(-0.155, -0.260, mProg)
      if (ax < innerHalfW && y < mouthTop && y > mouthBot) {
        return 0.0
      }
    }
    if (pt === 1 && z < -0.18) return 0.35
    if (z > 0.12 && y > -0.48) return 2.6
    return 1.0
  })

  const body = sampleAccumulatorToParticles(bodyAcc, bodyCount, (x, y, z, pt) => {
    if (pt === 0 && y > -0.23 && z > 0.04) return 0.06
    if (pt === 4 && Math.abs(x) > 1.05) return 0.40
    if (pt === 4) return 0.56
    if (pt === 0 && z > -0.26) return 4.8
    if (pt === 0 && z < -0.35) return 0.16
    return 0.85
  })

  const raycastGeometry = createRaycastProxyGeometry()

  const eyesGeometry = createDragonEyesGeometry(640)
  const eyeballMeshGeometry = createEyeballMeshGeometry()
  const eyelidMeshGeometry = createEyelidMeshGeometry()
  const mouthCavityGeometry = createMouthCavityGeometry()
  const teethMeshGeometry = createTeethMeshGeometry()

  const emberPositions = new Float32Array(emberCount * 3)
  const emberSeeds = new Float32Array(emberCount)
  for (let i = 0; i < emberCount; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = 0.65 + Math.random() * 2.55
    emberPositions[i * 3] = Math.cos(angle) * radius
    emberPositions[i * 3 + 1] = -2.4 + Math.random() * 4.3
    emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4
    emberSeeds[i] = Math.random()
  }

  const emberGeometry = new THREE.BufferGeometry()
  emberGeometry.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3))
  emberGeometry.setAttribute('aSeed', new THREE.BufferAttribute(emberSeeds, 1))
  emberGeometry.computeBoundingSphere()

  return {
    head,
    body,
    eyesGeometry,
    eyeballMeshGeometry,
    eyelidMeshGeometry,
    mouthCavityGeometry,
    teethMeshGeometry,
    raycastGeometry,
    emberGeometry,
  }
}
