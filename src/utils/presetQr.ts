import QRCode from 'qrcode'
import {
  COLLAGE_OPTIONS,
  DECORATION_OPTIONS,
  EFFECT_OPTIONS,
  FRAME_OPTIONS,
  TEMPLATES,
  type CollageLayout,
  type DecorativeSticker,
  type EffectPreset,
  type FrameStyle,
  type StudioState,
} from '../types'

/**
 * Compact, privacy-safe design configuration shared via QR code or URL hash.
 * Explicitly excludes photos, filenames, EXIF metadata, and user message text.
 */
export interface DesignPresetPayload {
  v: 1
  tpl: string
  fr: FrameStyle
  dc: DecorativeSticker
  cl: CollageLayout
  ef: EffectPreset
  ei: number
  b: number
  c: number
  s: number
  w: number
  g: number
  vn: number
  r: string
  rw: number
  rh: number
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let bin = ''
  bytes.forEach(b => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const bin = atob(padded)
  const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  const num = Number(n)
  if (!Number.isFinite(num)) return fallback
  return Math.max(min, Math.min(max, num))
}

export function encodeDesignConfig(state: StudioState): string {
  const payload: DesignPresetPayload = {
    v: 1,
    tpl: state.selectedTemplate,
    fr: state.frameStyle,
    dc: state.decoration,
    cl: state.collageLayout,
    ef: state.effect,
    ei: Math.round(state.effectIntensity),
    b: Math.round(state.brightness),
    c: Math.round(state.contrast),
    s: Math.round(state.saturation),
    w: Math.round(state.warmth),
    g: Math.round(state.grain),
    vn: Math.round(state.vignette),
    r: state.ratio,
    rw: Math.round(state.customRatioW),
    rh: Math.round(state.customRatioH),
  }
  return toBase64Url(JSON.stringify(payload))
}

export function decodeDesignConfig(raw: string): Partial<StudioState> | null {
  try {
    const token = raw.startsWith('#preset=') ? raw.slice('#preset='.length) : raw.startsWith('preset=') ? raw.slice('preset='.length) : raw
    if (!token || token.length > 1024) return null
    const parsed = JSON.parse(fromBase64Url(token)) as Record<string, unknown>
    if (parsed.v !== 1) return null

    const tpl = TEMPLATES.some(item => item.name === parsed.tpl) ? String(parsed.tpl) : TEMPLATES[0].name
    const fr = FRAME_OPTIONS.some(item => item.id === parsed.fr) ? (parsed.fr as FrameStyle) : 'classic-white'
    const dc = DECORATION_OPTIONS.some(item => item.id === parsed.dc) ? (parsed.dc as DecorativeSticker) : 'none'
    const cl = COLLAGE_OPTIONS.some(item => item.id === parsed.cl) ? (parsed.cl as CollageLayout) : 'single'
    const ef = EFFECT_OPTIONS.some(item => item.id === parsed.ef) ? (parsed.ef as EffectPreset) : 'none'
    const ratio = typeof parsed.r === 'string' && (/^\d{1,2}:\d{1,2}$/.test(parsed.r) || parsed.r === 'custom') ? parsed.r : '4:5'

    return {
      selectedTemplate: tpl,
      frameStyle: fr,
      frameVisible: fr !== 'none',
      decoration: dc,
      decorationVisible: dc !== 'none',
      collageLayout: cl,
      effect: ef,
      effectIntensity: clamp(parsed.ei, 0, 100, 40),
      brightness: clamp(parsed.b, 50, 150, 100),
      contrast: clamp(parsed.c, 50, 150, 100),
      saturation: clamp(parsed.s, 0, 200, 100),
      warmth: clamp(parsed.w, -50, 50, 0),
      grain: clamp(parsed.g, 0, 100, 0),
      vignette: clamp(parsed.vn, 0, 100, 0),
      ratio,
      customRatioW: clamp(parsed.rw, 1, 30, 4),
      customRatioH: clamp(parsed.rh, 1, 30, 5),
    }
  } catch {
    return null
  }
}

export function buildPresetShareUrl(state: StudioState): string {
  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://anish-kushwaha.online/TASVEER/'
  return `${base}#preset=${encodeDesignConfig(state)}`
}

export async function renderPresetQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 220,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#282521',
      light: '#fffdfa',
    },
  })
}
