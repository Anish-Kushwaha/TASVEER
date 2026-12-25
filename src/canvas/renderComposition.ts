import {
  FONT_OPTIONS,
  TEMPLATES,
  type EffectPreset,
  type FrameStyle,
  type StudioState,
  type TextLayer,
} from '../types'

function buildEffectFilter(effect: EffectPreset, intensity: number): string {
  const k = Math.max(0, Math.min(1, intensity / 100))
  if (k === 0 || effect === 'none') return ''
  switch (effect) {
    case 'warm-ivory':
      return `brightness(${(1 + 0.06 * k).toFixed(3)}) contrast(${(1 - 0.06 * k).toFixed(3)}) saturate(${(1 - 0.14 * k).toFixed(3)}) sepia(${(0.22 * k).toFixed(3)})`
    case 'vintage':
      return `contrast(${(1 - 0.08 * k).toFixed(3)}) brightness(${(1 + 0.03 * k).toFixed(3)}) saturate(${(1 - 0.25 * k).toFixed(3)}) sepia(${(0.38 * k).toFixed(3)})`
    case 'monochrome':
      return `grayscale(${k.toFixed(3)}) contrast(${(1 + 0.12 * k).toFixed(3)})`
    case 'sepia':
      return `sepia(${(0.85 * k).toFixed(3)}) contrast(${(1 + 0.05 * k).toFixed(3)})`
    case 'cinematic':
      return `contrast(${(1 + 0.18 * k).toFixed(3)}) saturate(${(1 - 0.18 * k).toFixed(3)}) brightness(${(1 - 0.04 * k).toFixed(3)}) hue-rotate(${(-6 * k).toFixed(2)}deg)`
    case 'soft-matte':
      return `brightness(${(1 + 0.07 * k).toFixed(3)}) contrast(${(1 - 0.18 * k).toFixed(3)}) saturate(${(1 - 0.15 * k).toFixed(3)})`
    case 'high-contrast':
      return `contrast(${(1 + 0.42 * k).toFixed(3)}) saturate(${(1 + 0.15 * k).toFixed(3)})`
    default:
      return ''
  }
}

export function getCombinedFilter(state: StudioState): string {
  const base = [
    `brightness(${state.brightness}%)`,
    `contrast(${state.contrast}%)`,
    `saturate(${state.saturation}%)`,
    state.warmth > 0
      ? `sepia(${(state.warmth / 140).toFixed(3)})`
      : state.warmth < 0
        ? `hue-rotate(${(state.warmth * 0.4).toFixed(2)}deg)`
        : '',
    buildEffectFilter(state.effect, state.effectIntensity),
  ]
  return base.filter(Boolean).join(' ')
}

export interface FrameInsets {
  top: number
  right: number
  bottom: number
  left: number
}

export function getFrameInsets(frame: FrameStyle, width: number, height: number, visible: boolean): FrameInsets {
  if (!visible || frame === 'none') return { top: 0, right: 0, bottom: 0, left: 0 }
  const minDim = Math.min(width, height)
  switch (frame) {
    case 'classic-white': {
      const p = Math.round(minDim * 0.045)
      return { top: p, right: p, bottom: p, left: p }
    }
    case 'polaroid': {
      const side = Math.round(minDim * 0.05)
      return { top: side, right: side, bottom: Math.round(height * 0.15), left: side }
    }
    case 'film-strip': {
      const sx = Math.round(width * 0.065)
      const sy = Math.round(height * 0.03)
      return { top: sy, right: sx, bottom: sy, left: sx }
    }
    case 'double-border': {
      const p = Math.round(minDim * 0.055)
      return { top: p, right: p, bottom: p, left: p }
    }
    case 'fine-line': {
      const p = Math.round(minDim * 0.035)
      return { top: p, right: p, bottom: p, left: p }
    }
    default:
      return { top: 0, right: 0, bottom: 0, left: 0 }
  }
}

function getFontFamily(fontId: string): string {
  return FONT_OPTIONS.find(f => f.id === fontId)?.family ?? FONT_OPTIONS[0].family
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  curve: number,
  letterSpacing: number,
  outline: boolean,
  outlineColor: string,
  lineWidth: number,
) {
  const chars = Array.from(text)
  if (!chars.length) return
  const widths = chars.map(ch => ctx.measureText(ch).width + letterSpacing)
  const totalWidth = widths.reduce((a, b) => a + b, 0) - letterSpacing
  // Map curve (-100..100) to radius; smaller abs radius = tighter bend
  const sign = curve >= 0 ? 1 : -1
  const strength = Math.abs(curve) / 100
  const radius = Math.max(totalWidth * 0.55, (1.6 - strength * 1.05) * totalWidth)
  const totalAngle = totalWidth / radius

  let angle = -totalAngle / 2
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const w = ctx.measureText(ch).width
    const stepAngle = (w + letterSpacing) / radius
    const charAngle = angle + (w / 2) / radius

    ctx.save()
    ctx.rotate(sign * charAngle)
    ctx.translate(0, -sign * radius)
    if (sign < 0) {
      ctx.rotate(Math.PI)
    }
    if (outline) {
      ctx.strokeStyle = outlineColor
      ctx.lineWidth = lineWidth
      ctx.lineJoin = 'round'
      ctx.strokeText(ch, 0, 0)
    }
    ctx.fillText(ch, 0, 0)
    ctx.restore()

    angle += stepAngle
  }
}

function drawTextWithSpacing(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign,
  letterSpacing: number,
  outline: boolean,
  outlineColor: string,
  lineWidth: number,
) {
  if (Math.abs(letterSpacing) < 0.05) {
    if (outline) {
      ctx.strokeStyle = outlineColor
      ctx.lineWidth = lineWidth
      ctx.lineJoin = 'round'
      ctx.strokeText(text, x, y)
    }
    ctx.fillText(text, x, y)
    return
  }
  const chars = Array.from(text)
  const widths = chars.map(ch => ctx.measureText(ch).width)
  const totalWidth = widths.reduce((a, b) => a + b, 0) + letterSpacing * Math.max(0, chars.length - 1)
  let startX = x
  if (align === 'center') startX = x - totalWidth / 2
  else if (align === 'right') startX = x - totalWidth

  const prevAlign = ctx.textAlign
  ctx.textAlign = 'left'
  for (let i = 0; i < chars.length; i++) {
    if (outline) {
      ctx.strokeStyle = outlineColor
      ctx.lineWidth = lineWidth
      ctx.lineJoin = 'round'
      ctx.strokeText(chars[i], startX, y)
    }
    ctx.fillText(chars[i], startX, y)
    startX += widths[i] + letterSpacing
  }
  ctx.textAlign = prevAlign
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  width: number,
  height: number,
) {
  if (!layer.visible || !layer.text.trim()) return
  const scale = width / 1000
  const fontSize = Math.max(10, layer.size * scale)
  const letterSpacing = layer.letterSpacing * scale
  const fontFamily = getFontFamily(layer.fontId)
  const content = layer.uppercase ? layer.text.toUpperCase() : layer.text
  const lines = content.split('\n')

  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity / 100))
  ctx.translate((layer.x / 100) * width, (layer.y / 100) * height)
  ctx.rotate((layer.rotation * Math.PI) / 180)
  ctx.font = `${layer.italic ? 'italic ' : ''}${layer.weight} ${fontSize}px ${fontFamily}`
  ctx.textBaseline = 'middle'

  const lineHeightPx = fontSize * layer.lineHeight
  const outlineWidth = Math.max(2, fontSize * 0.08)

  if (Math.abs(layer.curve) > 3) {
    ctx.textAlign = 'center'
    if (layer.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.38)'
      ctx.shadowBlur = 12 * scale
      ctx.shadowOffsetY = 3 * scale
    }
    ctx.fillStyle = layer.color
    const offset = layer.curve >= 0 ? 1 : -1
    const strength = Math.abs(layer.curve) / 100
    const singleLine = lines.join(' ')
    const approxW = ctx.measureText(singleLine).width + letterSpacing * singleLine.length
    const radius = Math.max(approxW * 0.55, (1.6 - strength * 1.05) * approxW)
    ctx.save()
    ctx.translate(0, offset * radius)
    drawCurvedText(ctx, singleLine, layer.curve, letterSpacing, layer.outline, layer.outlineColor, outlineWidth)
    ctx.restore()
    ctx.restore()
    return
  }

  // Measure lines for optional background pill
  const lineWidths = lines.map(line => {
    const baseW = ctx.measureText(line).width
    return baseW + Math.max(0, line.length - 1) * letterSpacing
  })
  const maxWidth = Math.max(...lineWidths, 0)
  const totalHeight = lines.length * lineHeightPx

  if (layer.bgEnabled && maxWidth > 0) {
    const padX = fontSize * 0.48
    const padY = fontSize * 0.28
    const rx = layer.align === 'left' ? -padX : layer.align === 'right' ? -maxWidth - padX : -maxWidth / 2 - padX
    const ry = -totalHeight / 2 - padY
    const rw = maxWidth + padX * 2
    const rh = totalHeight + padY * 2
    const r = Math.min(8 * scale, rh / 2)
    ctx.save()
    ctx.fillStyle = layer.bgColor
    ctx.globalAlpha = Math.max(0, Math.min(1, (layer.opacity / 100) * 0.85))
    ctx.beginPath()
    ctx.roundRect(rx, ry, rw, rh, r)
    ctx.fill()
    ctx.restore()
  }

  if (layer.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.4)'
    ctx.shadowBlur = 12 * scale
    ctx.shadowOffsetY = 3 * scale
  }

  ctx.textAlign = layer.align
  ctx.fillStyle = layer.color
  const startY = -totalHeight / 2 + lineHeightPx / 2
  lines.forEach((line, i) => {
    drawTextWithSpacing(
      ctx,
      line,
      0,
      startY + i * lineHeightPx,
      layer.align,
      letterSpacing,
      layer.outline,
      layer.outlineColor,
      outlineWidth,
    )
  })
  ctx.restore()
}

function drawFilmSprockets(ctx: CanvasRenderingContext2D, width: number, height: number, insetX: number) {
  ctx.save()
  ctx.fillStyle = 'rgba(245, 240, 232, 0.88)'
  const holeW = insetX * 0.46
  const holeH = holeW * 1.35
  const step = holeH * 1.85
  const marginX = (insetX - holeW) / 2
  const count = Math.floor((height - holeH) / step)
  const startY = (height - (count - 1) * step - holeH) / 2

  for (let i = 0; i < count; i++) {
    const y = startY + i * step
    ctx.beginPath()
    ctx.roundRect(marginX, y, holeW, holeH, holeW * 0.18)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(width - insetX + marginX, y, holeW, holeH, holeW * 0.18)
    ctx.fill()
  }
  ctx.restore()
}

function drawFilmGrain(ctx: CanvasRenderingContext2D, width: number, height: number, grain: number) {
  if (grain <= 0) return
  const tileSize = 180
  const tile = document.createElement('canvas')
  tile.width = tileSize
  tile.height = tileSize
  const tctx = tile.getContext('2d')
  if (!tctx) return
  const imgData = tctx.createImageData(tileSize, tileSize)
  const d = imgData.data
  const alpha = Math.round((grain / 100) * 52)
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0
    d[i] = v
    d[i + 1] = v
    d[i + 2] = v
    d[i + 3] = Math.round(Math.random() * alpha)
  }
  tctx.putImageData(imgData, 0, 0)
  const pattern = ctx.createPattern(tile, 'repeat')
  if (!pattern) return
  ctx.save()
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

function drawVignette(ctx: CanvasRenderingContext2D, width: number, height: number, vignette: number) {
  if (vignette <= 0) return
  const k = Math.max(0, Math.min(1, vignette / 100))
  const grad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.25,
    width / 2,
    height / 2,
    Math.hypot(width, height) * 0.55,
  )
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, `rgba(18,14,12,${(k * 0.72).toFixed(3)})`)
  ctx.save()
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

export function renderSampleArt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const grad = ctx.createLinearGradient(x, y, x + w, y + h)
  grad.addColorStop(0, '#d5c6b3')
  grad.addColorStop(0.5, '#f0e4d4')
  grad.addColorStop(1, '#a8a08d')
  ctx.fillStyle = grad
  ctx.fillRect(x, y, w, h)

  // Sun
  const sunR = w * 0.16
  ctx.fillStyle = '#e8c99e'
  ctx.beginPath()
  ctx.arc(x + w * 0.68, y + h * 0.3, sunR, 0, Math.PI * 2)
  ctx.fill()

  // Hills
  ctx.save()
  ctx.fillStyle = '#8d8d79'
  ctx.translate(x + w * 0.45, y + h * 0.98)
  ctx.rotate(-0.16)
  ctx.beginPath()
  ctx.ellipse(0, 0, w * 0.75, h * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.fillStyle = '#626b5e'
  ctx.translate(x + w * 0.78, y + h * 1.04)
  ctx.rotate(0.2)
  ctx.beginPath()
  ctx.ellipse(0, 0, w * 0.72, h * 0.32, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.restore()
}

export function renderComposition(
  canvas: HTMLCanvasElement,
  state: StudioState,
  image: HTMLImageElement | null,
  targetWidth: number,
) {
  const [rw, rh] = state.ratio.split(':').map(Number)
  const width = Math.max(200, Math.round(targetWidth))
  const height = Math.max(200, Math.round((width * rh) / rw))
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const tpl = TEMPLATES.find(t => t.name === state.selectedTemplate) ?? TEMPLATES[0]
  // Frame backdrop
  let bg = tpl.bgHex
  if (state.frameVisible) {
    if (state.frameStyle === 'polaroid') bg = '#f8f5f0'
    else if (state.frameStyle === 'classic-white') bg = tpl.bgHex
    else if (state.frameStyle === 'film-strip') bg = '#1e1f1c'
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const insets = getFrameInsets(state.frameStyle, width, height, state.frameVisible)
  const ix = insets.left
  const iy = insets.top
  const iw = Math.max(10, width - insets.left - insets.right)
  const ih = Math.max(10, height - insets.top - insets.bottom)

  // Draw inner photo stage
  ctx.save()
  ctx.beginPath()
  ctx.rect(ix, iy, iw, ih)
  ctx.clip()

  ctx.fillStyle = state.frameStyle === 'film-strip' ? '#252622' : '#eae3d9'
  ctx.fillRect(ix, iy, iw, ih)

  if (image && state.photoVisible) {
    ctx.save()
    ctx.translate(ix + iw / 2 + (state.panX / 100) * iw, iy + ih / 2 + (state.panY / 100) * ih)
    ctx.rotate((state.rotation * Math.PI) / 180)
    ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1)

    const rotated = Math.abs(state.rotation) % 180 === 90
    const fitW = rotated ? ih : iw
    const fitH = rotated ? iw : ih
    const baseScale =
      state.fitMode === 'cover'
        ? Math.max(fitW / image.width, fitH / image.height)
        : Math.min(fitW / image.width, fitH / image.height)
    const scale = baseScale * (state.zoom / 100)

    ctx.filter = getCombinedFilter(state)
    ctx.drawImage(
      image,
      (-image.width * scale) / 2,
      (-image.height * scale) / 2,
      image.width * scale,
      image.height * scale,
    )
    ctx.filter = 'none'
    ctx.restore()
  } else {
    ctx.save()
    ctx.filter = getCombinedFilter(state)
    renderSampleArt(ctx, ix, iy, iw, ih)
    ctx.filter = 'none'
    ctx.restore()
  }

  // Vignette & grain inside image area
  drawVignette(ctx, ix + iw, iy + ih, state.vignette)
  drawFilmGrain(ctx, ix + iw, iy + ih, state.grain)

  ctx.restore()

  // Frame decorations
  if (state.frameVisible) {
    if (state.frameStyle === 'film-strip') {
      drawFilmSprockets(ctx, width, height, insets.left)
    } else if (state.frameStyle === 'fine-line') {
      ctx.save()
      ctx.strokeStyle = tpl.tone === 'film' || tpl.tone === 'mono' ? 'rgba(242,233,217,0.45)' : 'rgba(60,48,38,0.32)'
      ctx.lineWidth = Math.max(1.5, width * 0.0022)
      ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2)
      ctx.restore()
    } else if (state.frameStyle === 'double-border') {
      ctx.save()
      const lineColor = tpl.tone === 'film' || tpl.tone === 'mono' ? 'rgba(242,233,217,0.55)' : 'rgba(90,68,55,0.36)'
      ctx.strokeStyle = lineColor
      ctx.lineWidth = Math.max(1.5, width * 0.002)
      ctx.strokeRect(ix, iy, iw, ih)
      const outerPad = Math.max(6, Math.round(Math.min(width, height) * 0.018))
      ctx.strokeRect(outerPad, outerPad, width - outerPad * 2, height - outerPad * 2)
      ctx.restore()
    } else if (state.frameStyle === 'polaroid') {
      ctx.save()
      ctx.strokeStyle = 'rgba(60,48,38,0.1)'
      ctx.lineWidth = 2
      ctx.strokeRect(ix, iy, iw, ih)
      ctx.restore()
    }
  }

  // Draw all independent text layers in z-order
  for (const layer of state.textLayers) {
    drawTextLayer(ctx, layer, width, height)
  }
}
