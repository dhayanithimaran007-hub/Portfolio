import * as THREE from 'three'
import type { DeviceClassification } from '../dragon/deviceQuality'
import { getCachedProjectImageSync, loadCachedProjectImage } from './projectImageCache'
import type { SpiralSlotSpec } from './spiralConfig'

const CARD_W = 1024
const CARD_H = 640

const DETAIL_FOCUS_BY_ID: Record<string, { focusX: number; focusY: number; zoom: number }> = {
  sentinelai: { focusX: 0.78, focusY: 0.56, zoom: 1.12 },
  hackmatex: { focusX: 0.22, focusY: 0.56, zoom: 1.10 },
  'smart-campus': { focusX: 0.70, focusY: 0.78, zoom: 1.12 },
  'dragon-lore': { focusX: 0.50, focusY: 0.45, zoom: 1.12 },
}

const ALT_FOCUS_BY_ID: Record<string, { focusX: number; focusY: number; zoom: number }> = {
  sentinelai: { focusX: 0.28, focusY: 0.42, zoom: 1.10 },
  hackmatex: { focusX: 0.80, focusY: 0.56, zoom: 1.10 },
  'smart-campus': { focusX: 0.55, focusY: 0.22, zoom: 1.12 },
  'dragon-lore': { focusX: 0.14, focusY: 0.45, zoom: 1.08 },
}

let sharedFontsReadyPromise: Promise<void> | null = null

function getFontsReadyPromise(): Promise<void> {
  if (sharedFontsReadyPromise) return sharedFontsReadyPromise
  if (typeof document === 'undefined' || !document.fonts) {
    sharedFontsReadyPromise = Promise.resolve()
    return sharedFontsReadyPromise
  }
  sharedFontsReadyPromise = Promise.race([
    Promise.allSettled([
      document.fonts.load('800 30px "Anybody"'),
      document.fonts.ready,
    ]),
    new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  ]).then(() => undefined)
  return sharedFontsReadyPromise
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

function drawContainImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || CARD_W
  const ih = img.naturalHeight || CARD_H
  const scale = Math.min(dw / iw, dh / ih)
  const w = iw * scale
  const h = ih * scale
  const ox = dx + (dw - w) * 0.5
  const oy = dy + (dh - h) * 0.5
  ctx.drawImage(img, 0, 0, iw, ih, ox, oy, w, h)
}

function drawFocusedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusX: number,
  focusY: number,
  zoom: number
) {
  const iw = img.naturalWidth || CARD_W
  const ih = img.naturalHeight || CARD_H
  const baseScale = Math.max(dw / iw, dh / ih) * zoom
  const sw = dw / baseScale
  const sh = dh / baseScale
  const sx = Math.max(0, Math.min(iw - sw, (iw - sw) * focusX))
  const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * focusY))
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

function drawCardPlaceholderInterior(
  ctx: CanvasRenderingContext2D,
  spec: SpiralSlotSpec,
  frameX: number,
  frameY: number,
  frameW: number,
  frameH: number,
  failed: boolean
) {
  const cx = frameX + frameW * 0.5
  const cy = frameY + frameH * 0.5

  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, frameW * 0.45)
  glow.addColorStop(0, 'rgba(120, 0, 255, 0.16)')
  glow.addColorStop(0.55, 'rgba(16, 9, 27, 0.18)')
  glow.addColorStop(1, 'rgba(5, 5, 5, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(frameX, frameY, frameW, frameH)

  // Subtle architectural grid lines while preview streams in
  ctx.strokeStyle = 'rgba(48, 32, 68, 0.34)'
  ctx.lineWidth = 1
  for (let gx = frameX + 98; gx < frameX + frameW - 40; gx += 98) {
    ctx.beginPath()
    ctx.moveTo(gx, frameY + 24)
    ctx.lineTo(gx, frameY + frameH - 24)
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#D6B5FF'
  ctx.font = 'condensed 700 18px "Anybody", system-ui, sans-serif'
  ctx.fillText(
    failed ? 'PREVIEW IMAGE UNAVAILABLE · VIEW CASE DETAILS' : 'LOADING SYSTEM PREVIEW...',
    cx,
    cy - 10
  )

  ctx.fillStyle = '#9993A8'
  ctx.font = 'condensed 500 14px "Anybody", system-ui, sans-serif'
  ctx.fillText(spec.meta.metaLine.toUpperCase(), cx, cy + 20)
}

function paintCardArt(
  ctx: CanvasRenderingContext2D,
  spec: SpiralSlotSpec,
  img: HTMLImageElement | null,
  texScale: number,
  failed: boolean
) {
  const { meta, variant, projectIndex, slotIndex } = spec
  const bg = meta.cardBg
  const accent = meta.accentHex
  const ink = meta.inkHex
  const dot = meta.dotHex
  const titleLabel = (meta.project.displayTitle ?? meta.project.name).toUpperCase()
  const turn = Math.floor(slotIndex / 4)
  const slotTag = `${String(projectIndex + 1).padStart(2, '0')} // ${
    variant === 'secondary'
      ? 'INTERFACE DETAIL'
      : variant === 'tertiary'
        ? 'SYSTEMS OVERVIEW'
        : meta.project.category.toUpperCase()
  }`

  ctx.setTransform(texScale, 0, 0, texScale, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.clearRect(0, 0, CARD_W, CARD_H)

  // Deep obsidian-violet glass card slab
  const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  grad.addColorStop(0, bg)
  grad.addColorStop(0.55, '#0B0B12')
  grad.addColorStop(1, '#190A30')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Diagonal frosted glass top sheen across upper corner
  const glassSheen = ctx.createLinearGradient(0, 0, CARD_W * 0.72, CARD_H * 0.55)
  glassSheen.addColorStop(0, 'rgba(214, 181, 255, 0.11)')
  glassSheen.addColorStop(0.45, 'rgba(182, 106, 255, 0.03)')
  glassSheen.addColorStop(1, 'rgba(5, 5, 5, 0)')
  ctx.fillStyle = glassSheen
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Outer purple glass frame border
  ctx.strokeStyle = 'rgba(182, 106, 255, 0.36)'
  ctx.lineWidth = 2
  ctx.strokeRect(10, 10, CARD_W - 20, CARD_H - 20)

  // Compact frosted top telemetry bar framing screenshot viewport below
  ctx.fillStyle = 'rgba(11, 11, 18, 0.72)'
  ctx.fillRect(22, 18, CARD_W - 44, 58)

  ctx.beginPath()
  ctx.arc(46, 47, 6, 0, Math.PI * 2)
  ctx.fillStyle = dot
  ctx.fill()

  ctx.fillStyle = ink
  ctx.font = 'condensed 800 30px "Anybody", system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(titleLabel, 64, 48)

  ctx.fillStyle = '#D6B5FF'
  ctx.font = 'condensed 600 15px "Anybody", system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(slotTag, CARD_W - 38, 40)

  ctx.fillStyle = '#9993A8'
  ctx.font = 'condensed 500 13px "Anybody", system-ui, sans-serif'
  ctx.fillText(meta.stackSummary.toUpperCase(), CARD_W - 38, 60)

  const beamGrad = ctx.createLinearGradient(22, 0, CARD_W - 22, 0)
  beamGrad.addColorStop(0, accent)
  beamGrad.addColorStop(0.55, dot)
  beamGrad.addColorStop(1, 'rgba(48, 32, 68, 0.25)')
  ctx.fillStyle = beamGrad
  ctx.fillRect(22, 76, CARD_W - 44, 1.5)

  const frameX = 22
  const frameY = 86
  const frameW = CARD_W - 44
  const frameH = CARD_H - 108

  ctx.save()
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 16)
  ctx.clip()
  ctx.fillStyle = '#050505'
  ctx.fillRect(frameX, frameY, frameW, frameH)

  if (img && img.complete && img.naturalWidth > 0) {
    if (variant === 'secondary' || variant === 'tertiary') {
      const table = variant === 'secondary' ? DETAIL_FOCUS_BY_ID : ALT_FOCUS_BY_ID
      const focusSpec = table[meta.project.id] ?? { focusX: 0.5, focusY: 0.5, zoom: 1.12 }
      drawFocusedImage(
        ctx,
        img,
        frameX,
        frameY,
        frameW,
        frameH,
        focusSpec.focusX,
        focusSpec.focusY,
        focusSpec.zoom
      )
    } else {
      drawContainImage(ctx, img, frameX, frameY, frameW, frameH)
    }
  } else {
    drawCardPlaceholderInterior(ctx, spec, frameX, frameY, frameW, frameH, failed)
  }

  const bottomGlassGrad = ctx.createLinearGradient(0, CARD_H - 96, 0, CARD_H - 22)
  bottomGlassGrad.addColorStop(0, 'rgba(5, 5, 5, 0)')
  bottomGlassGrad.addColorStop(1, turn === 2 ? 'rgba(5, 5, 12, 0.52)' : 'rgba(5, 5, 12, 0.24)')
  ctx.fillStyle = bottomGlassGrad
  ctx.fillRect(frameX, frameY, frameW, frameH)
  ctx.restore()

  ctx.strokeStyle = 'rgba(182, 106, 255, 0.52)'
  ctx.lineWidth = 1.75
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 16)
  ctx.stroke()

  ctx.save()
  ctx.font = 'condensed 700 13px "Anybody", system-ui, sans-serif'
  const chipText = `${meta.year.toUpperCase()}  ·  CLICK TO INSPECT`
  const chipW = ctx.measureText(chipText).width + 26
  const chipX = CARD_W - 42 - chipW
  const chipY = CARD_H - 54
  drawRoundedRectPath(ctx, chipX, chipY, chipW, 26, 6)
  ctx.fillStyle = 'rgba(16, 9, 27, 0.84)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(182, 106, 255, 0.55)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#F5F2FF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(chipText, chipX + chipW * 0.5, chipY + 13.5)
  ctx.restore()
}

export interface ManagedCardTexture {
  texture: THREE.CanvasTexture
  isHydrated: () => boolean
  hydrate: (onComplete?: () => void) => Promise<void>
  dispose: () => void
}

/**
 * Computes optimal canvas resolution multiplier per device tier & spiral turn depth
 * so front cards stay crisp while deep fog/mobile slots cut VRAM ~68–85%.
 */
function resolveSlotTexScale(
  variant: SpiralSlotSpec['variant'],
  deviceClass: DeviceClassification,
  maxTextureSize: number
): number {
  const isCompactDevice = deviceClass === 'mobile' || deviceClass === 'tablet'
  if (isCompactDevice) {
    if (variant === 'primary') return 1.0 // 1024x640
    if (variant === 'secondary') return 0.75 // 768x480
    return 0.5 // 512x320
  }

  if (variant === 'primary') {
    return maxTextureSize >= 4096 ? 1.5 : 1.0 // 1536x960 crisp primary
  }
  if (variant === 'secondary') {
    return 1.0 // 1024x640
  }
  return 0.75 // 768x480 deep fog horizon
}

export function createProjectCardTexture(
  spec: SpiralSlotSpec,
  maxAnisotropy: number,
  maxTextureSize = 4096,
  deviceClass: DeviceClassification = 'desktop'
): ManagedCardTexture {
  const texScale = resolveSlotTexScale(spec.variant, deviceClass, maxTextureSize)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(CARD_W * texScale)
  canvas.height = Math.round(CARD_H * texScale)
  const ctx = canvas.getContext('2d')

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.LinearSRGBColorSpace
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy =
    spec.variant === 'primary'
      ? Math.min(deviceClass === 'mobile' ? 4 : 12, maxAnisotropy)
      : Math.min(4, maxAnisotropy)
  texture.generateMipmaps = true

  // Use lightweight 640w WebP on mobile/tablet OR distant turn-2 slots when available
  const useCompactImage =
    Boolean(spec.compactImageSrc) &&
    (deviceClass === 'mobile' ||
      (deviceClass === 'tablet' && spec.variant !== 'primary') ||
      spec.variant === 'tertiary')
  const preferredSrc = useCompactImage && spec.compactImageSrc ? spec.compactImageSrc : spec.imageSrc

  let disposed = false
  let loadedImg: HTMLImageElement | null = getCachedProjectImageSync(preferredSrc)
  let failed = false
  let hydratePromise: Promise<void> | null = null

  const repaint = () => {
    if (disposed || !ctx) return
    paintCardArt(ctx, spec, loadedImg, texScale, failed)
    texture.needsUpdate = true
  }

  // Paint immediately if image already decoded in cache; otherwise draw lightweight glass placeholder
  repaint()

  const hydrate = (onComplete?: () => void): Promise<void> => {
    if (disposed) return Promise.resolve()
    if (loadedImg) {
      onComplete?.()
      return Promise.resolve()
    }
    if (hydratePromise) return hydratePromise

    hydratePromise = Promise.all([
      loadCachedProjectImage(preferredSrc),
      getFontsReadyPromise(),
    ]).then(([decodedImg]) => {
      if (disposed) return
      if (decodedImg) {
        loadedImg = decodedImg
        failed = false
      } else {
        failed = true
      }
      repaint()
      onComplete?.()
    })

    return hydratePromise
  }

  // Re-paint crisp webfont labels only once for already-hydrated or primary cards
  if (spec.variant === 'primary') {
    void getFontsReadyPromise().then(() => {
      if (!disposed) repaint()
    })
  }

  return {
    texture,
    isHydrated: () => loadedImg !== null || failed,
    hydrate,
    dispose: () => {
      disposed = true
      texture.dispose()
    },
  }
}
