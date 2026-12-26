import { getLanguageMeta } from '../data/multilingual'
import { parseAspectRatio, type DemoPortrait, type StudioState } from '../types'

export interface ActiveToken {
  text: string
  langCode: string
  fontFamily: string
  dir: 'ltr' | 'rtl'
}

export interface PlacedWord {
  text: string
  x: number
  y: number
  fontSize: number
  fontWeight: number
  fontFamily: string
  dir: 'ltr' | 'rtl'
  color: string
  opacity: number
}

export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0').slice(0, 6)
  const r = parseInt(full.slice(0, 2), 16) || 0
  const g = parseInt(full.slice(2, 4), 16) || 0
  const b = parseInt(full.slice(4, 6), 16) || 0
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.52
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0').slice(0, 6)
  return [
    parseInt(full.slice(0, 2), 16) || 245,
    parseInt(full.slice(2, 4), 16) || 239,
    parseInt(full.slice(4, 6), 16) || 230,
  ]
}

export function collectMultilingualTokens(state: Pick<StudioState, 'enabledLangs' | 'translations' | 'customLines'>): ActiveToken[] {
  const tokens: ActiveToken[] = []

  // Gather active language entries
  for (const code of state.enabledLangs) {
    const raw = (state.translations[code] ?? '').trim()
    if (!raw) continue
    const meta = getLanguageMeta(code)
    tokens.push({
      text: raw,
      langCode: code,
      fontFamily: meta.fontFamily,
      dir: meta.dir,
    })
  }

  // Gather custom user lines
  const custom = state.customLines
    .split(/\n+/)
    .map(l => l.trim())
    .filter(Boolean)
  for (const line of custom) {
    const hasRtl = /[\u0600-\u06FF\u0750-\u077F]/.test(line)
    tokens.push({
      text: line,
      langCode: hasRtl ? 'ur' : 'en',
      fontFamily: hasRtl ? getLanguageMeta('ur').fontFamily : "Georgia, 'Noto Sans Devanagari', 'Segoe UI', sans-serif",
      dir: hasRtl ? 'rtl' : 'ltr',
    })
  }

  if (tokens.length === 0) {
    return [
      { text: 'I love you', langCode: 'en', fontFamily: getLanguageMeta('en').fontFamily, dir: 'ltr' },
      { text: 'मैं तुमसे प्यार करता हूँ', langCode: 'hi', fontFamily: getLanguageMeta('hi').fontFamily, dir: 'ltr' },
    ]
  }
  return tokens
}

function deterministicShuffle<T>(items: T[]): T[] {
  const arr = [...items]
  let seed = 133791
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Splits phrases into compact word-units so faces stay crisp while scripts
 * like Devanagari, Urdu/Arabic, Bengali, Tamil, and CJK keep ligatures intact.
 */
function expandUnits(tokens: ActiveToken[], compact: boolean): ActiveToken[] {
  if (!compact) return tokens
  const out: ActiveToken[] = []
  for (const tok of tokens) {
    const parts = tok.text.split(/\s+/).filter(Boolean)
    if (parts.length <= 2) {
      out.push(tok)
    } else {
      // Keep short 1-2 word meaningful bites so contours stay super detailed
      for (let i = 0; i < parts.length; i += 2) {
        out.push({ ...tok, text: parts.slice(i, i + 2).join(' ') })
      }
    }
  }
  return out.length ? out : tokens
}

/**
 * Generates a realistic, high-contrast studio portrait bust on an offscreen canvas
 * so the landing screen immediately demonstrates a full person formed from pure text.
 */
export function drawDemoPortrait(ctx: CanvasRenderingContext2D, w: number, h: number, variant: DemoPortrait) {
  ctx.fillStyle = '#09090b'
  ctx.fillRect(0, 0, w, h)

  if (variant === 'couple') {
    const drawBust = (cx: number, cy: number, scale: number, tint: string, shadowTint: string) => {
      // Rim glow
      const rim = ctx.createRadialGradient(cx, cy, w * 0.08 * scale, cx, cy, w * 0.42 * scale)
      rim.addColorStop(0, tint)
      rim.addColorStop(0.58, shadowTint)
      rim.addColorStop(1, 'rgba(9,9,11,0)')
      ctx.fillStyle = rim
      ctx.beginPath()
      ctx.arc(cx, cy, w * 0.42 * scale, 0, Math.PI * 2)
      ctx.fill()

      // Shoulders
      const sg = ctx.createLinearGradient(cx - w * 0.25 * scale, cy + h * 0.14 * scale, cx + w * 0.25 * scale, cy + h * 0.42 * scale)
      sg.addColorStop(0, tint)
      sg.addColorStop(0.65, shadowTint)
      sg.addColorStop(1, '#1b1817')
      ctx.fillStyle = sg
      ctx.beginPath()
      ctx.ellipse(cx, cy + h * 0.34 * scale, w * 0.27 * scale, h * 0.22 * scale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Head
      const hg = ctx.createRadialGradient(cx - w * 0.04 * scale, cy - h * 0.04 * scale, w * 0.02, cx, cy, w * 0.16 * scale)
      hg.addColorStop(0, '#fff2e3')
      hg.addColorStop(0.55, tint)
      hg.addColorStop(1, '#322622')
      ctx.fillStyle = hg
      ctx.beginPath()
      ctx.ellipse(cx, cy, w * 0.135 * scale, h * 0.145 * scale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Hair crown
      ctx.fillStyle = '#241b1a'
      ctx.beginPath()
      ctx.ellipse(cx, cy - h * 0.065 * scale, w * 0.142 * scale, h * 0.092 * scale, 0, Math.PI, Math.PI * 2)
      ctx.fill()
    }
    drawBust(w * 0.36, h * 0.43, 0.94, '#d99e8b', '#523430')
    drawBust(w * 0.64, h * 0.46, 0.9, '#b8c4d9', '#343c4d')
    // Subtle glowing heart emblem above
    ctx.save()
    ctx.translate(w * 0.5, h * 0.19)
    const s = Math.min(w, h) * 0.055
    const hGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, s * 1.4)
    hGrad.addColorStop(0, '#ffd4c7')
    hGrad.addColorStop(1, '#b5574e')
    ctx.fillStyle = hGrad
    ctx.beginPath()
    ctx.moveTo(0, s * 0.55)
    ctx.bezierCurveTo(-s * 1.25, -s * 0.4, -s * 0.72, -s * 1.35, 0, -s * 0.42)
    ctx.bezierCurveTo(s * 0.72, -s * 1.35, s * 1.25, -s * 0.4, 0, s * 0.55)
    ctx.fill()
    ctx.restore()
    return
  }

  // Dramatic studio side-lit single portrait bust
  const bgHalo = ctx.createRadialGradient(w * 0.42, h * 0.36, w * 0.06, w * 0.48, h * 0.44, Math.max(w, h) * 0.56)
  bgHalo.addColorStop(0, '#5a3f34')
  bgHalo.addColorStop(0.5, '#251a18')
  bgHalo.addColorStop(1, '#09090b')
  ctx.fillStyle = bgHalo
  ctx.fillRect(0, 0, w, h)

  // Hair back volume
  const hairGrad = ctx.createLinearGradient(w * 0.2, h * 0.1, w * 0.8, h * 0.65)
  hairGrad.addColorStop(0, '#d8a679')
  hairGrad.addColorStop(0.28, '#543528')
  hairGrad.addColorStop(1, '#171110')
  ctx.fillStyle = hairGrad
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.38, w * 0.31, h * 0.29, 0, 0, Math.PI * 2)
  ctx.fill()

  // Shoulders & drape
  const shoulderGrad = ctx.createLinearGradient(w * 0.12, h * 0.62, w * 0.86, h * 0.96)
  shoulderGrad.addColorStop(0, '#f0d5be')
  shoulderGrad.addColorStop(0.32, '#b48269')
  shoulderGrad.addColorStop(0.68, '#4e352e')
  shoulderGrad.addColorStop(1, '#191212')
  ctx.fillStyle = shoulderGrad
  ctx.beginPath()
  ctx.moveTo(w * 0.04, h)
  ctx.quadraticCurveTo(w * 0.14, h * 0.67, w * 0.39, h * 0.62)
  ctx.lineTo(w * 0.61, h * 0.62)
  ctx.quadraticCurveTo(w * 0.86, h * 0.67, w * 0.96, h)
  ctx.closePath()
  ctx.fill()

  // Neck
  const neckGrad = ctx.createLinearGradient(w * 0.4, h * 0.52, w * 0.62, h * 0.72)
  neckGrad.addColorStop(0, '#ebd0b6')
  neckGrad.addColorStop(0.55, '#9d6a54')
  neckGrad.addColorStop(1, '#36211c')
  ctx.fillStyle = neckGrad
  ctx.beginPath()
  ctx.roundRect(w * 0.415, h * 0.5, w * 0.17, h * 0.21, w * 0.04)
  ctx.fill()

  // Collarbone highlight
  ctx.strokeStyle = 'rgba(255,235,214,0.65)'
  ctx.lineWidth = Math.max(2, w * 0.015)
  ctx.beginPath()
  ctx.moveTo(w * 0.28, h * 0.73)
  ctx.quadraticCurveTo(w * 0.44, h * 0.77, w * 0.5, h * 0.75)
  ctx.quadraticCurveTo(w * 0.56, h * 0.77, w * 0.72, h * 0.73)
  ctx.stroke()

  // Face oval with crisp key-light vs shadow modeling
  const faceGrad = ctx.createRadialGradient(w * 0.38, h * 0.34, w * 0.03, w * 0.52, h * 0.4, w * 0.29)
  faceGrad.addColorStop(0, '#fff4e6')
  faceGrad.addColorStop(0.32, '#f0cbb0')
  faceGrad.addColorStop(0.65, '#b67d64')
  faceGrad.addColorStop(1, '#3a221d')
  ctx.fillStyle = faceGrad
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.37, w * 0.225, h * 0.235, 0, 0, Math.PI * 2)
  ctx.fill()

  // Subtle hair bangs framing forehead
  ctx.fillStyle = '#2d1c18'
  ctx.beginPath()
  ctx.ellipse(w * 0.46, h * 0.18, w * 0.24, h * 0.085, -0.18, Math.PI * 0.9, Math.PI * 2.08)
  ctx.fill()
  // Bright rim light along left hair edge
  ctx.strokeStyle = 'rgba(255,220,180,0.85)'
  ctx.lineWidth = Math.max(2, w * 0.014)
  ctx.beginPath()
  ctx.arc(w * 0.49, h * 0.35, w * 0.26, Math.PI * 0.85, Math.PI * 1.48)
  ctx.stroke()

  // Eyebrows
  ctx.strokeStyle = '#2a1a16'
  ctx.lineWidth = Math.max(2, w * 0.018)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(w * 0.345, h * 0.315)
  ctx.quadraticCurveTo(w * 0.4, h * 0.295, w * 0.455, h * 0.312)
  ctx.moveTo(w * 0.545, h * 0.312)
  ctx.quadraticCurveTo(w * 0.6, h * 0.295, w * 0.655, h * 0.315)
  ctx.stroke()

  // Eyes (dark sockets + sparkling catchlight for instant face recognition)
  const drawEye = (ex: number, ey: number) => {
    ctx.fillStyle = 'rgba(46,27,22,0.55)'
    ctx.beginPath()
    ctx.ellipse(ex, ey, w * 0.056, h * 0.028, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff5eb'
    ctx.beginPath()
    ctx.ellipse(ex, ey, w * 0.042, h * 0.017, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#231614'
    ctx.beginPath()
    ctx.arc(ex, ey, w * 0.018, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(ex - w * 0.006, ey - h * 0.004, w * 0.006, 0, Math.PI * 2)
    ctx.fill()
  }
  drawEye(w * 0.405, h * 0.355)
  drawEye(w * 0.595, h * 0.355)

  // Nose bridge highlight & shadow
  ctx.strokeStyle = 'rgba(255,244,230,0.8)'
  ctx.lineWidth = Math.max(2, w * 0.017)
  ctx.beginPath()
  ctx.moveTo(w * 0.495, h * 0.34)
  ctx.lineTo(w * 0.49, h * 0.435)
  ctx.stroke()
  ctx.fillStyle = 'rgba(58,34,27,0.65)'
  ctx.beginPath()
  ctx.ellipse(w * 0.505, h * 0.452, w * 0.036, h * 0.014, 0, 0, Math.PI * 2)
  ctx.fill()

  // Lips
  const lipGrad = ctx.createLinearGradient(w * 0.42, h * 0.49, w * 0.58, h * 0.54)
  lipGrad.addColorStop(0, '#c86a62')
  lipGrad.addColorStop(0.5, '#df8278')
  lipGrad.addColorStop(1, '#7a3331')
  ctx.fillStyle = lipGrad
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.508, w * 0.072, h * 0.025, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(52,20,20,0.7)'
  ctx.lineWidth = Math.max(1.5, w * 0.008)
  ctx.beginPath()
  ctx.moveTo(w * 0.432, h * 0.506)
  ctx.quadraticCurveTo(w * 0.5, h * 0.517, w * 0.568, h * 0.506)
  ctx.stroke()
}

interface SampledField {
  w: number
  h: number
  rgba: Uint8ClampedArray
  luma: Float32Array
  edge: Float32Array
  sourceCanvas: HTMLCanvasElement
}

function sampleSourceField(
  state: StudioState,
  photo: HTMLImageElement | null,
  aspectW: number,
  aspectH: number,
): SampledField {
  const w = 220
  const h = Math.max(80, Math.round((w * aspectH) / aspectW))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!

  ctx.fillStyle = state.invertTones ? '#ffffff' : '#0b0a09'
  ctx.fillRect(0, 0, w, h)

  if (photo) {
    ctx.save()
    ctx.translate(w / 2 + (state.panX / 100) * w, h / 2 + (state.panY / 100) * h)
    ctx.rotate((state.rotation * Math.PI) / 180)
    ctx.scale(state.flipX ? -1 : 1, 1)
    const rotated = Math.abs(state.rotation) % 180 === 90
    const fitW = rotated ? h : w
    const fitH = rotated ? w : h
    const scale = Math.max(fitW / photo.width, fitH / photo.height) * (state.zoom / 100)
    ctx.drawImage(photo, (-photo.width * scale) / 2, (-photo.height * scale) / 2, photo.width * scale, photo.height * scale)
    ctx.restore()
  } else {
    ctx.save()
    ctx.translate(w / 2 + (state.panX / 100) * w, h / 2 + (state.panY / 100) * h)
    const s = state.zoom / 100
    ctx.scale(state.flipX ? -s : s, s)
    ctx.translate(-w / 2, -h / 2)
    drawDemoPortrait(ctx, w, h, state.demoPortrait)
    ctx.restore()
  }

  const imgData = ctx.getImageData(0, 0, w, h)
  const rgba = imgData.data
  const luma = new Float32Array(w * h)
  const brightFactor = state.brightness / 100
  const contrastFactor = state.contrast / 100
  const gammaVal = Math.max(0.4, Math.min(2.2, state.gamma / 100))

  for (let i = 0; i < w * h; i++) {
    const r = rgba[i * 4] / 255
    const g = rgba[i * 4 + 1] / 255
    const b = rgba[i * 4 + 2] / 255
    let y = (0.2126 * r + 0.7152 * g + 0.0722 * b) * brightFactor
    y = (y - 0.5) * contrastFactor + 0.5
    y = Math.max(0, Math.min(1, y))
    y = Math.pow(y, gammaVal)
    if (state.invertTones) y = 1 - y
    luma[i] = y
  }

  // Sobel edge magnitude for sharp eyes, nose, lips & hair contour
  const edge = new Float32Array(w * h)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x
      const tl = luma[idx - w - 1]
      const tc = luma[idx - w]
      const tr = luma[idx - w + 1]
      const ml = luma[idx - 1]
      const mr = luma[idx + 1]
      const bl = luma[idx + w - 1]
      const bc = luma[idx + w]
      const br = luma[idx + w + 1]
      const gx = -tl - 2 * ml - bl + tr + 2 * mr + br
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br
      edge[idx] = Math.min(1, Math.hypot(gx, gy) * 1.45)
    }
  }

  return { w, h, rgba, luma, edge, sourceCanvas: canvas }
}

function boostRgb(r: number, g: number, b: number, lightBg: boolean, contrastBoost: number): [number, number, number] {
  const avg = (r + g + b) / 3
  const sat = 1.28
  let nr = avg + (r - avg) * sat
  let ng = avg + (g - avg) * sat
  let nb = avg + (b - avg) * sat
  const factor = lightBg ? 0.92 : 1.22 + contrastBoost * 0.14
  nr = Math.max(0, Math.min(255, Math.round(nr * factor + (lightBg ? 0 : 18))))
  ng = Math.max(0, Math.min(255, Math.round(ng * factor + (lightBg ? 0 : 14))))
  nb = Math.max(0, Math.min(255, Math.round(nb * factor + (lightBg ? 0 : 14))))
  return [nr, ng, nb]
}

function sampleRegion(field: SampledField, x0: number, y0: number, x1: number, y1: number, canvasW: number, canvasH: number) {
  const sx0 = Math.max(0, Math.min(field.w - 1, Math.floor((x0 / canvasW) * field.w)))
  const sx1 = Math.max(sx0 + 1, Math.min(field.w, Math.ceil((x1 / canvasW) * field.w)))
  const sy0 = Math.max(0, Math.min(field.h - 1, Math.floor((y0 / canvasH) * field.h)))
  const sy1 = Math.max(sy0 + 1, Math.min(field.h, Math.ceil((y1 / canvasH) * field.h)))

  let rSum = 0
  let gSum = 0
  let bSum = 0
  let lSum = 0
  let eSum = 0
  let count = 0

  for (let sy = sy0; sy < sy1; sy++) {
    for (let sx = sx0; sx < sx1; sx++) {
      const i = sy * field.w + sx
      rSum += field.rgba[i * 4]
      gSum += field.rgba[i * 4 + 1]
      bSum += field.rgba[i * 4 + 2]
      lSum += field.luma[i]
      eSum = Math.max(eSum, field.edge[i])
      count++
    }
  }
  if (!count) return { r: 245, g: 239, b: 230, luma: 0.5, edge: 0 }
  return {
    r: rSum / count,
    g: gSum / count,
    b: bSum / count,
    luma: lSum / count,
    edge: eSum,
  }
}

export interface PortraitLayoutResult {
  width: number
  height: number
  bgHex: string
  words: PlacedWord[]
  field: SampledField
}

export function computePortraitLayout(
  state: StudioState,
  photo: HTMLImageElement | null,
  targetWidth: number,
  measureCtx: CanvasRenderingContext2D,
): PortraitLayoutResult {
  const [rw, rh] = parseAspectRatio(state)
  const width = Math.max(240, Math.round(targetWidth))
  const height = Math.max(240, Math.round((width * rh) / rw))
  const lightBg = isLightHex(state.bgHex)
  const scale = width / 1000
  const captionSpace = state.showCaption ? Math.round(46 * scale) : 0
  const drawH = Math.max(120, height - captionSpace)

  const field = sampleSourceField(state, photo, width, drawH)
  const rawTokens = collectMultilingualTokens(state)
  const compact = state.mode === 'micro-dense' || state.mode === 'contour-sharp'
  const baseTokens = expandUnits(rawTokens, compact)
  const stream = state.mixMode === 'mixed' ? deterministicShuffle(baseTokens) : baseTokens

  const sizeMultiplier = state.mode === 'micro-dense' ? 0.68 : state.mode === 'contour-sharp' ? 0.9 : 1
  const baseFontPx = Math.max(6.5, state.fontSize * sizeMultiplier * scale)
  const lineStep = Math.max(baseFontPx * 0.86, baseFontPx * (state.lineDensity / 100))
  const edgeStrength = state.edgeBoost / 100
  const [inkR, inkG, inkB] = hexToRgb(state.inkHex)

  // Overscan when rotated so diagonal text fills every corner
  const angleRad = (state.flowAngle * Math.PI) / 180
  const pad = Math.abs(state.flowAngle) > 0.5 ? Math.max(width, drawH) * 0.22 : 0
  const startY = -pad + lineStep * 0.55
  const endY = drawH + pad
  const minX = -pad
  const maxX = width + pad

  const words: PlacedWord[] = []
  let tokenIdx = 0
  let rowIdx = 0

  for (let y = startY; y <= endY; y += lineStep) {
    let x = minX + ((rowIdx % 3) * -baseFontPx * 2.1)
    const bandToken = stream[rowIdx % stream.length]

    while (x < maxX) {
      const tok = state.mixMode === 'bands' ? bandToken : stream[tokenIdx % stream.length]
      tokenIdx++

      const probeWeight = state.boldWeight ? 700 : 500
      measureCtx.font = `${probeWeight} ${baseFontPx}px ${tok.fontFamily}`
      const textWidth = Math.max(baseFontPx * 1.4, measureCtx.measureText(tok.text).width)
      const gap = baseFontPx * 0.88

      // Map rotated text coordinate back into unrotated canvas space for accurate sampling
      const cx = x + textWidth / 2
      const cy = y
      const rx = angleRad ? (cx - width / 2) * Math.cos(angleRad) - (cy - drawH / 2) * Math.sin(angleRad) + width / 2 : cx
      const ry = angleRad ? (cx - width / 2) * Math.sin(angleRad) + (cy - drawH / 2) * Math.cos(angleRad) + drawH / 2 : cy

      if (rx + textWidth / 2 >= 0 && rx - textWidth / 2 <= width && ry + baseFontPx >= 0 && ry - baseFontPx <= drawH) {
        const sample = sampleRegion(field, rx - textWidth * 0.45, ry - lineStep * 0.45, rx + textWidth * 0.45, ry + lineStep * 0.45, width, drawH)

        // Strength = how visibly bold/opaque the word should be on this canvas bg
        const toneStrength = lightBg ? 1 - sample.luma : sample.luma
        const edgeBoostVal =
          state.mode === 'contour-sharp'
            ? sample.edge * (0.55 + edgeStrength * 0.65)
            : sample.edge * edgeStrength * 0.45
        const prominence = Math.max(0, Math.min(1, toneStrength * 0.94 + edgeBoostVal))

        let opacity = 0.08 + Math.pow(prominence, 1.05) * 0.92
        let fontSize = baseFontPx
        let fontWeight = state.boldWeight ? (prominence > 0.36 ? 700 : 500) : 400

        if (state.mode === 'sculpted-ink') {
          fontSize = baseFontPx * (0.72 + prominence * 0.38)
          fontWeight = prominence > 0.52 ? 800 : prominence > 0.28 ? 600 : 400
          opacity = 0.07 + Math.pow(prominence, 1.15) * 0.93
        } else if (state.mode === 'contour-sharp') {
          fontSize = baseFontPx * (0.86 + Math.min(0.22, edgeBoostVal * 0.3 + prominence * 0.14))
          fontWeight = sample.edge > 0.26 || prominence > 0.48 ? 800 : 500
          opacity = 0.09 + Math.pow(prominence, 1.0) * 0.91
        } else if (state.mode === 'micro-dense') {
          opacity = 0.12 + Math.pow(prominence, 0.9) * 0.88
        }

        let color: string
        if (state.colorMode === 'photo') {
          const [br, bg, bb] = boostRgb(sample.r, sample.g, sample.b, lightBg, state.contrast / 100 - 1)
          color = `rgb(${br},${bg},${bb})`
        } else {
          color = `rgb(${inkR},${inkG},${inkB})`
        }

        words.push({
          text: tok.text,
          x: cx,
          y: cy,
          fontSize,
          fontWeight,
          fontFamily: tok.fontFamily,
          dir: tok.dir,
          color,
          opacity: Math.max(0.05, Math.min(1, opacity)),
        })
      }

      x += textWidth + gap
    }
    rowIdx++
  }

  return { width, height, bgHex: state.bgHex, words, field }
}

export function renderTextPortrait(
  canvas: HTMLCanvasElement,
  state: StudioState,
  photo: HTMLImageElement | null,
  targetWidth: number,
  peekOriginal = false,
) {
  const [rw, rh] = parseAspectRatio(state)
  const width = Math.max(240, Math.round(targetWidth))
  const height = Math.max(240, Math.round((width * rh) / rw))
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const scale = width / 1000
  const captionSpace = state.showCaption ? Math.round(46 * scale) : 0
  const drawH = Math.max(120, height - captionSpace)

  const layout = computePortraitLayout(state, photo, targetWidth, ctx)

  // Solid background
  ctx.fillStyle = state.bgHex
  ctx.fillRect(0, 0, width, height)

  // Optional source photo underlay (strictly 0% by default so image is 100% pure text!)
  if (peekOriginal) {
    ctx.drawImage(layout.field.sourceCanvas, 0, 0, width, drawH)
    return
  }
  if (state.underlayOpacity > 0) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(0.25, state.underlayOpacity / 100))
    ctx.drawImage(layout.field.sourceCanvas, 0, 0, width, drawH)
    ctx.restore()
  }

  // Render pure multilingual text portrait
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, width, drawH)
  ctx.clip()

  if (Math.abs(state.flowAngle) > 0.5) {
    ctx.translate(width / 2, drawH / 2)
    ctx.rotate((state.flowAngle * Math.PI) / 180)
    ctx.translate(-width / 2, -drawH / 2)
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (const w of layout.words) {
    ctx.globalAlpha = w.opacity
    ctx.fillStyle = w.color
    ctx.font = `${w.fontWeight} ${w.fontSize.toFixed(1)}px ${w.fontFamily}`
    ctx.direction = w.dir
    ctx.fillText(w.text, w.x, w.y)
  }
  ctx.direction = 'ltr'
  ctx.restore()

  // Optional subtle gallery caption strip below portrait
  if (state.showCaption && state.captionText.trim()) {
    ctx.save()
    ctx.globalAlpha = 0.72
    ctx.fillStyle = isLightHex(state.bgHex) ? '#3b3530' : '#efe7dd'
    ctx.font = `500 ${Math.max(11, 16 * scale)}px Georgia, serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(state.captionText.trim(), width / 2, drawH + captionSpace * 0.52)
    ctx.restore()
  }
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Exports the entire multilingual text portrait as an infinitely scalable
 * vector SVG poster containing real <text> nodes.
 */
export function renderTextPortraitSvg(state: StudioState, photo: HTMLImageElement | null, targetWidth = 1200): string {
  const probe = document.createElement('canvas')
  const pctx = probe.getContext('2d')!
  const layout = computePortraitLayout(state, photo, targetWidth, pctx)
  const scale = layout.width / 1000
  const captionSpace = state.showCaption ? Math.round(46 * scale) : 0
  const drawH = Math.max(120, layout.height - captionSpace)

  const transformAttr =
    Math.abs(state.flowAngle) > 0.5
      ? ` transform="rotate(${state.flowAngle} ${layout.width / 2} ${drawH / 2})"`
      : ''

  const textNodes = layout.words
    .map(w => {
      const fam = escapeXml(w.fontFamily)
      const dirAttr = w.dir === 'rtl' ? ' direction="rtl"' : ''
      return `<text x="${w.x.toFixed(1)}" y="${w.y.toFixed(1)}" font-family="${fam}" font-size="${w.fontSize.toFixed(1)}" font-weight="${w.fontWeight}" fill="${w.color}" fill-opacity="${w.opacity.toFixed(2)}" text-anchor="middle" dominant-baseline="middle"${dirAttr}>${escapeXml(w.text)}</text>`
    })
    .join('\n  ')

  const captionNode =
    state.showCaption && state.captionText.trim()
      ? `<text x="${(layout.width / 2).toFixed(1)}" y="${(drawH + captionSpace * 0.52).toFixed(1)}" font-family="Georgia, serif" font-size="${Math.max(11, 16 * scale).toFixed(1)}" fill="${isLightHex(state.bgHex) ? '#3b3530' : '#efe7dd'}" fill-opacity="0.72" text-anchor="middle" dominant-baseline="middle">${escapeXml(state.captionText.trim())}</text>`
      : ''

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}">
  <defs><clipPath id="stage"><rect x="0" y="0" width="${layout.width}" height="${drawH}"/></clipPath></defs>
  <rect width="${layout.width}" height="${layout.height}" fill="${escapeXml(state.bgHex)}"/>
  <g clip-path="url(#stage)"${transformAttr}>
  ${textNodes}
  </g>
  ${captionNode}
</svg>`
}
