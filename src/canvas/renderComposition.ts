import {
  FONT_OPTIONS,
  TEMPLATES,
  parseAspectRatio,
  type CollageLayout,
  type DecorativeSticker,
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
    case 'scrapbook': {
      const p = Math.round(minDim * 0.065)
      return { top: p, right: p, bottom: Math.round(minDim * 0.085), left: p }
    }
    case 'postcard': {
      const p = Math.round(minDim * 0.055)
      return { top: p, right: p, bottom: Math.round(minDim * 0.075), left: p }
    }
    case 'celebration': {
      const p = Math.round(minDim * 0.05)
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
    if (sign < 0) ctx.rotate(Math.PI)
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

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3)
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  width: number,
  height: number,
  animProgress = 1,
) {
  if (!layer.visible || !layer.text.trim()) return
  const scale = width / 1000
  const fontSize = Math.max(10, layer.size * scale)
  const letterSpacing = layer.letterSpacing * scale
  const fontFamily = getFontFamily(layer.fontId)
  const rawContent = layer.uppercase ? layer.text.toUpperCase() : layer.text
  const p = easeOutCubic(animProgress)

  let alphaMul = 1
  let offsetX = 0
  let offsetY = 0
  let content = rawContent

  if (animProgress < 1 && layer.animation !== 'none') {
    if (layer.animation === 'fade') {
      alphaMul = p
    } else if (layer.animation === 'rise') {
      alphaMul = p
      offsetY = (1 - p) * 34 * scale
    } else if (layer.animation === 'drift') {
      alphaMul = p
      offsetX = (1 - p) * -42 * scale
    } else if (layer.animation === 'typewriter') {
      const len = Math.max(1, Math.ceil(rawContent.length * Math.max(0, Math.min(1, animProgress))))
      content = rawContent.slice(0, len)
    }
  }

  const lines = content.split('\n')
  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, (layer.opacity / 100) * alphaMul))
  ctx.translate((layer.x / 100) * width + offsetX, (layer.y / 100) * height + offsetY)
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
    ctx.globalAlpha = Math.max(0, Math.min(1, (layer.opacity / 100) * 0.85 * alphaMul))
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

function drawCornerTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const tw = Math.min(w, h) * 0.16
  const th = tw * 0.28
  ctx.save()
  ctx.fillStyle = 'rgba(240, 229, 206, 0.78)'
  ctx.strokeStyle = 'rgba(130, 108, 82, 0.18)'
  ctx.lineWidth = 1.5
  const corners: [number, number, number][] = [
    [x + tw * 0.15, y + th * 0.1, -0.55],
    [x + w - tw * 0.15, y + th * 0.1, 0.55],
    [x + tw * 0.15, y + h - th * 0.1, 0.55],
    [x + w - tw * 0.15, y + h - th * 0.1, -0.55],
  ]
  for (const [cx, cy, ang] of corners) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(ang)
    ctx.fillRect(-tw / 2, -th / 2, tw, th)
    ctx.strokeRect(-tw / 2, -th / 2, tw, th)
    ctx.restore()
  }
  ctx.restore()
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.28
    const ang = (i * Math.PI) / 4
    const px = Math.cos(ang) * rad
    const py = Math.sin(ang) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawDecoration(
  ctx: CanvasRenderingContext2D,
  decoration: DecorativeSticker,
  width: number,
  height: number,
  isDarkTone: boolean,
) {
  if (decoration === 'none') return
  const scale = width / 1000
  const accent = isDarkTone ? 'rgba(242,223,192,0.85)' : 'rgba(155,102,95,0.78)'
  ctx.save()
  if (decoration === 'sparkles') {
    drawSparkle(ctx, width * 0.11, height * 0.1, 22 * scale, accent)
    drawSparkle(ctx, width * 0.16, height * 0.15, 11 * scale, accent)
    drawSparkle(ctx, width * 0.89, height * 0.88, 22 * scale, accent)
    drawSparkle(ctx, width * 0.83, height * 0.83, 12 * scale, accent)
  } else if (decoration === 'heart') {
    const hx = width * 0.88
    const hy = height * 0.11
    const s = 18 * scale
    ctx.translate(hx, hy)
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.moveTo(0, s * 0.45)
    ctx.bezierCurveTo(-s * 1.2, -s * 0.45, -s * 0.7, -s * 1.35, 0, -s * 0.45)
    ctx.bezierCurveTo(s * 0.7, -s * 1.35, s * 1.2, -s * 0.45, 0, s * 0.45)
    ctx.fill()
  } else if (decoration === 'botanical') {
    ctx.strokeStyle = isDarkTone ? 'rgba(225,232,216,0.72)' : 'rgba(98,107,94,0.7)'
    ctx.lineWidth = Math.max(1.5, 2.2 * scale)
    const bx = width * 0.1
    const by = height * 0.88
    ctx.beginPath()
    ctx.moveTo(bx, by + 35 * scale)
    ctx.quadraticCurveTo(bx + 18 * scale, by - 5 * scale, bx + 48 * scale, by - 36 * scale)
    ctx.stroke()
    ctx.fillStyle = isDarkTone ? 'rgba(225,232,216,0.45)' : 'rgba(98,107,94,0.38)'
    for (let i = 0; i < 3; i++) {
      const lx = bx + (10 + i * 14) * scale
      const ly = by + (10 - i * 16) * scale
      ctx.save()
      ctx.translate(lx, ly)
      ctx.rotate(-0.6 + i * 0.15)
      ctx.beginPath()
      ctx.ellipse(-9 * scale, 0, 12 * scale, 5 * scale, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(9 * scale, -4 * scale, 12 * scale, 5 * scale, 0.9, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  } else if (decoration === 'stamp') {
    const sw = 78 * scale
    const sh = 92 * scale
    const sx = width - sw - 38 * scale
    const sy = 38 * scale
    ctx.fillStyle = 'rgba(255,253,248,0.88)'
    ctx.strokeStyle = 'rgba(130,90,72,0.55)'
    ctx.lineWidth = Math.max(1.5, 2 * scale)
    ctx.setLineDash([5 * scale, 4 * scale])
    ctx.fillRect(sx, sy, sw, sh)
    ctx.strokeRect(sx, sy, sw, sh)
    ctx.setLineDash([])
    ctx.strokeStyle = 'rgba(130,90,72,0.45)'
    ctx.strokeRect(sx + 8 * scale, sy + 8 * scale, sw - 16 * scale, sh - 16 * scale)
    ctx.fillStyle = 'rgba(130,90,72,0.72)'
    ctx.font = `600 ${Math.max(8, 12 * scale)}px Georgia, serif`
    ctx.textAlign = 'center'
    ctx.fillText('TASVEER', sx + sw / 2, sy + sh * 0.48)
    ctx.font = `${Math.max(7, 9 * scale)}px system-ui, sans-serif`
    ctx.fillText('AIRMAIL', sx + sw / 2, sy + sh * 0.65)
  } else if (decoration === 'tape') {
    drawCornerTape(ctx, width * 0.05, height * 0.05, width * 0.9, height * 0.9)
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

export function renderSampleArt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, variant = 0) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const palettes: [string, string, string, string, string, string][] = [
    ['#d5c6b3', '#f0e4d4', '#a8a08d', '#e8c99e', '#8d8d79', '#626b5e'],
    ['#cbd4d2', '#ebe7df', '#96a19c', '#ead6b5', '#7f8c86', '#56615d'],
    ['#e5cfd0', '#f6eae5', '#b99c99', '#f2d9b8', '#a0827f', '#725c5a'],
    ['#d9d2c4', '#f1eadc', '#9d9586', '#e6c28c', '#7c7669', '#4f4a41'],
  ]
  const p = palettes[variant % palettes.length]

  const grad = ctx.createLinearGradient(x, y, x + w, y + h)
  grad.addColorStop(0, p[0])
  grad.addColorStop(0.5, p[1])
  grad.addColorStop(1, p[2])
  ctx.fillStyle = grad
  ctx.fillRect(x, y, w, h)

  const sunR = Math.min(w, h) * 0.19
  ctx.fillStyle = p[3]
  ctx.beginPath()
  ctx.arc(x + w * (variant % 2 === 0 ? 0.68 : 0.34), y + h * 0.3, sunR, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.fillStyle = p[4]
  ctx.translate(x + w * 0.45, y + h * 0.98)
  ctx.rotate(-0.16)
  ctx.beginPath()
  ctx.ellipse(0, 0, w * 0.75, h * 0.36, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.fillStyle = p[5]
  ctx.translate(x + w * 0.78, y + h * 1.04)
  ctx.rotate(0.2)
  ctx.beginPath()
  ctx.ellipse(0, 0, w * 0.72, h * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.restore()
}

function getCollageSlots(layout: CollageLayout, ix: number, iy: number, iw: number, ih: number, gap: number): { x: number; y: number; w: number; h: number }[] {
  if (layout === 'split-v') {
    const sw = (iw - gap) / 2
    return [
      { x: ix, y: iy, w: sw, h: ih },
      { x: ix + sw + gap, y: iy, w: sw, h: ih },
    ]
  }
  if (layout === 'split-h') {
    const sh = (ih - gap) / 2
    return [
      { x: ix, y: iy, w: iw, h: sh },
      { x: ix, y: iy + sh + gap, w: iw, h: sh },
    ]
  }
  if (layout === 'grid-4') {
    const sw = (iw - gap) / 2
    const sh = (ih - gap) / 2
    return [
      { x: ix, y: iy, w: sw, h: sh },
      { x: ix + sw + gap, y: iy, w: sw, h: sh },
      { x: ix, y: iy + sh + gap, w: sw, h: sh },
      { x: ix + sw + gap, y: iy + sh + gap, w: sw, h: sh },
    ]
  }
  return [{ x: ix, y: iy, w: iw, h: ih }]
}

export function renderComposition(
  canvas: HTMLCanvasElement,
  state: StudioState,
  photosInput: HTMLImageElement | (HTMLImageElement | null)[] | null,
  targetWidth: number,
  animProgress = 1,
) {
  const [rw, rh] = parseAspectRatio(state)
  const width = Math.max(200, Math.round(targetWidth))
  const height = Math.max(200, Math.round((width * rh) / rw))
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const photos = Array.isArray(photosInput) ? photosInput : [photosInput]
  const tpl = TEMPLATES.find(t => t.name === state.selectedTemplate) ?? TEMPLATES[0]
  const isDarkTone = tpl.tone === 'film' || tpl.tone === 'mono' || tpl.bgHex === '#2b2521'

  let bg = tpl.bgHex
  if (state.frameVisible) {
    if (state.frameStyle === 'polaroid') bg = '#f8f5f0'
    else if (state.frameStyle === 'film-strip') bg = '#1e1f1c'
    else if (state.frameStyle === 'scrapbook') bg = '#efe7da'
    else if (state.frameStyle === 'postcard') bg = '#f6efe4'
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const insets = getFrameInsets(state.frameStyle, width, height, state.frameVisible)
  const ix = insets.left
  const iy = insets.top
  const iw = Math.max(10, width - insets.left - insets.right)
  const ih = Math.max(10, height - insets.top - insets.bottom)

  const gap = Math.max(6, Math.round(Math.min(iw, ih) * 0.02))
  const slots = getCollageSlots(state.collageLayout, ix, iy, iw, ih, gap)
  const filterStr = getCombinedFilter(state)

  slots.forEach((slot, idx) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(slot.x, slot.y, slot.w, slot.h)
    ctx.clip()

    ctx.fillStyle = state.frameStyle === 'film-strip' ? '#252622' : '#eae3d9'
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h)

    const img = photos[idx] ?? null
    if (img && state.photoVisible) {
      ctx.save()
      const panFactorX = idx === 0 ? state.panX : 0
      const panFactorY = idx === 0 ? state.panY : 0
      ctx.translate(slot.x + slot.w / 2 + (panFactorX / 100) * slot.w, slot.y + slot.h / 2 + (panFactorY / 100) * slot.h)
      if (idx === 0) {
        ctx.rotate((state.rotation * Math.PI) / 180)
        ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1)
      }
      const rotated = idx === 0 && Math.abs(state.rotation) % 180 === 90
      const fitW = rotated ? slot.h : slot.w
      const fitH = rotated ? slot.w : slot.h
      const baseScale =
        state.fitMode === 'cover'
          ? Math.max(fitW / img.width, fitH / img.height)
          : Math.min(fitW / img.width, fitH / img.height)
      const scale = baseScale * ((idx === 0 ? state.zoom : 100) / 100)

      ctx.filter = filterStr
      ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale)
      ctx.filter = 'none'
      ctx.restore()
    } else {
      ctx.save()
      ctx.filter = filterStr
      renderSampleArt(ctx, slot.x, slot.y, slot.w, slot.h, idx)
      ctx.filter = 'none'
      ctx.restore()
    }

    ctx.restore()
  })

  // Apply vignette & grain over the inner photo stage
  ctx.save()
  ctx.beginPath()
  ctx.rect(ix, iy, iw, ih)
  ctx.clip()
  drawVignette(ctx, ix + iw, iy + ih, state.vignette)
  drawFilmGrain(ctx, ix + iw, iy + ih, state.grain)
  ctx.restore()

  // Frame treatments
  if (state.frameVisible) {
    if (state.frameStyle === 'film-strip') {
      drawFilmSprockets(ctx, width, height, insets.left)
    } else if (state.frameStyle === 'fine-line') {
      ctx.save()
      ctx.strokeStyle = isDarkTone ? 'rgba(242,233,217,0.45)' : 'rgba(60,48,38,0.32)'
      ctx.lineWidth = Math.max(1.5, width * 0.0022)
      ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2)
      ctx.restore()
    } else if (state.frameStyle === 'double-border') {
      ctx.save()
      const lineColor = isDarkTone ? 'rgba(242,233,217,0.55)' : 'rgba(90,68,55,0.36)'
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
    } else if (state.frameStyle === 'scrapbook') {
      ctx.save()
      ctx.strokeStyle = 'rgba(110,88,66,0.22)'
      ctx.lineWidth = Math.max(1.5, width * 0.002)
      ctx.strokeRect(ix, iy, iw, ih)
      drawCornerTape(ctx, ix, iy, iw, ih)
      ctx.restore()
    } else if (state.frameStyle === 'postcard') {
      ctx.save()
      ctx.strokeStyle = 'rgba(125,90,74,0.4)'
      ctx.lineWidth = Math.max(1.5, width * 0.0022)
      ctx.setLineDash([Math.max(6, width * 0.012), Math.max(4, width * 0.008)])
      const op = Math.max(10, Math.round(Math.min(width, height) * 0.02))
      ctx.strokeRect(op, op, width - op * 2, height - op * 2)
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(125,90,74,0.65)'
      ctx.font = `600 ${Math.max(10, width * 0.014)}px Georgia, serif`
      ctx.textAlign = 'center'
      ctx.fillText('POST CARD  ·  TASVEER', width / 2, height - insets.bottom * 0.4)
      ctx.restore()
    } else if (state.frameStyle === 'celebration') {
      ctx.save()
      const gold = isDarkTone ? 'rgba(232,201,158,0.82)' : 'rgba(168,132,78,0.72)'
      ctx.strokeStyle = gold
      ctx.lineWidth = Math.max(2, width * 0.0026)
      const op = Math.max(10, Math.round(Math.min(width, height) * 0.022))
      ctx.strokeRect(op, op, width - op * 2, height - op * 2)
      drawSparkle(ctx, op, op, width * 0.016, gold)
      drawSparkle(ctx, width - op, op, width * 0.016, gold)
      drawSparkle(ctx, op, height - op, width * 0.016, gold)
      drawSparkle(ctx, width - op, height - op, width * 0.016, gold)
      ctx.restore()
    }
  }

  // Optional decorative accent overlay
  if (state.decorationVisible && state.decoration !== 'none') {
    drawDecoration(ctx, state.decoration, width, height, isDarkTone)
  }

  // Draw independent text layers in z-order
  for (const layer of state.textLayers) {
    drawTextLayer(ctx, layer, width, height, animProgress)
  }
}
