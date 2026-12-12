import * as THREE from 'three'
import type { SpiralSlotSpec } from './spiralConfig'

const CARD_W = 1024
const CARD_H = 640

const DETAIL_FOCUS_BY_ID: Record<string, { focusX: number; focusY: number; zoom: number }> = {
  sentinelai: { focusX: 0.45, focusY: 0.85, zoom: 1.12 },
  hackmatex: { focusX: 0.22, focusY: 0.56, zoom: 1.10 },
  'smart-campus': { focusX: 0.70, focusY: 0.78, zoom: 1.12 },
  'dragon-lore': { focusX: 0.50, focusY: 0.45, zoom: 1.12 },
}

const ALT_FOCUS_BY_ID: Record<string, { focusX: number; focusY: number; zoom: number }> = {
  sentinelai: { focusX: 0.42, focusY: 0.18, zoom: 1.08 },
  hackmatex: { focusX: 0.80, focusY: 0.56, zoom: 1.10 },
  'smart-campus': { focusX: 0.55, focusY: 0.22, zoom: 1.12 },
  'dragon-lore': { focusX: 0.14, focusY: 0.45, zoom: 1.08 },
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

function paintCardArt(
  ctx: CanvasRenderingContext2D,
  spec: SpiralSlotSpec,
  img: HTMLImageElement | null,
  texScale = 1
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

  // Compact frosted top telemetry bar cleanly framing full-width 16:9 screenshot below
  ctx.fillStyle = 'rgba(11, 11, 18, 0.72)'
  ctx.fillRect(22, 18, CARD_W - 44, 58)

  // Glowing index beacon dot + Bold condensed project title
  ctx.beginPath()
  ctx.arc(46, 47, 6, 0, Math.PI * 2)
  ctx.fillStyle = dot
  ctx.fill()

  ctx.fillStyle = ink
  ctx.font = 'condensed 800 30px "Anybody", system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(titleLabel, 64, 48)

  // Right-side stack & category pill
  ctx.fillStyle = '#D6B5FF'
  ctx.font = 'condensed 600 15px "Anybody", system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(slotTag, CARD_W - 38, 40)

  ctx.fillStyle = '#9993A8'
  ctx.font = 'condensed 500 13px "Anybody", system-ui, sans-serif'
  ctx.fillText(meta.stackSummary.toUpperCase(), CARD_W - 38, 60)

  // Thin purple glowing hairline separating header from screenshot
  const beamGrad = ctx.createLinearGradient(22, 0, CARD_W - 22, 0)
  beamGrad.addColorStop(0, accent)
  beamGrad.addColorStop(0.55, dot)
  beamGrad.addColorStop(1, 'rgba(48, 32, 68, 0.25)')
  ctx.fillStyle = beamGrad
  ctx.fillRect(22, 76, CARD_W - 44, 1.5)

  // Main 16:9 screenshot viewport (aspect 980 / 536 = 1.828 matching 16:9 UI screenshots)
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
  }

  // Subtle dark depth glaze ONLY on deep Turn-2 horizon cards (turn === 2) + subtle bottom glass reflection
  const bottomGlassGrad = ctx.createLinearGradient(0, CARD_H - 96, 0, CARD_H - 22)
  bottomGlassGrad.addColorStop(0, 'rgba(5, 5, 5, 0)')
  bottomGlassGrad.addColorStop(1, turn === 2 ? 'rgba(5, 5, 12, 0.52)' : 'rgba(5, 5, 12, 0.24)')
  ctx.fillStyle = bottomGlassGrad
  ctx.fillRect(frameX, frameY, frameW, frameH)
  ctx.restore()

  // Crisp inner purple border framing the screenshot glass
  ctx.strokeStyle = 'rgba(182, 106, 255, 0.52)'
  ctx.lineWidth = 1.75
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 16)
  ctx.stroke()

  // Bottom-right subtle glass badge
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
  dispose: () => void
}

export function createProjectCardTexture(
  spec: SpiralSlotSpec,
  maxAnisotropy: number,
  maxTextureSize = 4096
): ManagedCardTexture {
  // Supersample canvas to 2048x1280 on GPUs supporting >=4096px textures so UI text & borders remain crisp
  const texScale = maxTextureSize >= 4096 ? 2 : 1
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W * texScale
  canvas.height = CARD_H * texScale
  const ctx = canvas.getContext('2d')

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.LinearSRGBColorSpace
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = Math.min(16, maxAnisotropy)
  texture.generateMipmaps = true

  let disposed = false
  let loadedImg: HTMLImageElement | null = null

  const repaint = () => {
    if (disposed || !ctx) return
    paintCardArt(ctx, spec, loadedImg, texScale)
    texture.needsUpdate = true
  }

  repaint()

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    if (disposed) return
    loadedImg = img
    repaint()
  }
  img.src = spec.imageSrc

  if (typeof document !== 'undefined' && document.fonts) {
    Promise.allSettled([
      document.fonts.load('800 64px "Anybody"'),
      document.fonts.load('700 30px "Anybody"'),
      document.fonts.ready,
    ]).then(() => {
      repaint()
    })
  }

  return {
    texture,
    dispose: () => {
      disposed = true
      img.onload = null
      texture.dispose()
    },
  }
}
