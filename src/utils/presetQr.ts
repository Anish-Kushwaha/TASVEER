import QRCode from 'qrcode'
import { MULTILINGUAL_SCRIPTS } from '../data/multilingual'
import { MODE_OPTIONS, type MixMode, type PortraitMode, type StudioState } from '../types'

/**
 * Compact, privacy-safe text-portrait visual recipe for QR code / URL hash.
 * Explicitly excludes uploaded photos, filenames, EXIF, and user message text.
 */
export interface DesignPresetPayload {
  v: 2
  m: PortraitMode
  mx: MixMode
  cm: 'photo' | 'mono'
  ink: string
  bg: string
  fs: number
  ld: number
  eb: number
  fa: number
  bw: boolean
  b: number
  c: number
  gm: number
  iv: boolean
  r: string
  rw: number
  rh: number
  lg: string[]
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

function validHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback
}

export function encodeDesignConfig(state: StudioState): string {
  const payload: DesignPresetPayload = {
    v: 2,
    m: state.mode,
    mx: state.mixMode,
    cm: state.colorMode,
    ink: state.inkHex,
    bg: state.bgHex,
    fs: Math.round(state.fontSize * 10) / 10,
    ld: Math.round(state.lineDensity),
    eb: Math.round(state.edgeBoost),
    fa: Math.round(state.flowAngle),
    bw: state.boldWeight,
    b: Math.round(state.brightness),
    c: Math.round(state.contrast),
    gm: Math.round(state.gamma),
    iv: state.invertTones,
    r: state.ratio,
    rw: Math.round(state.customRatioW),
    rh: Math.round(state.customRatioH),
    lg:
      state.enabledLangs.length === MULTILINGUAL_SCRIPTS.length
        ? ['*']
        : state.enabledLangs.filter(code => MULTILINGUAL_SCRIPTS.some(s => s.code === code)),
  }
  return toBase64Url(JSON.stringify(payload))
}

export function decodeDesignConfig(raw: string): Partial<StudioState> | null {
  try {
    const token = raw.startsWith('#preset=') ? raw.slice('#preset='.length) : raw.startsWith('preset=') ? raw.slice('preset='.length) : raw
    if (!token || token.length > 2048) return null
    const parsed = JSON.parse(fromBase64Url(token)) as Record<string, unknown>
    if (parsed.v !== 2) return null

    const mode = MODE_OPTIONS.some(item => item.id === parsed.m) ? (parsed.m as PortraitMode) : 'color-words'
    const mixMode: MixMode =
      parsed.mx === 'sequence' || parsed.mx === 'mixed' || parsed.mx === 'bands' ? parsed.mx : 'diverse'
    const colorMode: 'photo' | 'mono' = parsed.cm === 'mono' ? 'mono' : 'photo'
    const ratio = typeof parsed.r === 'string' && (/^\d{1,2}:\d{1,2}$/.test(parsed.r) || parsed.r === 'custom') ? parsed.r : '4:5'
    const validCodes = Array.isArray(parsed.lg)
      ? parsed.lg.includes('*')
        ? MULTILINGUAL_SCRIPTS.map(s => s.code)
        : parsed.lg.filter((c): c is string => typeof c === 'string' && MULTILINGUAL_SCRIPTS.some(s => s.code === c))
      : undefined

    return {
      mode,
      mixMode,
      colorMode,
      inkHex: validHex(parsed.ink, '#f5efe6'),
      bgHex: validHex(parsed.bg, '#0d0c0b'),
      fontSize: clamp(parsed.fs, 3.5, 24, 6.5),
      lineDensity: clamp(parsed.ld, 80, 150, 94),
      edgeBoost: clamp(parsed.eb, 0, 100, 58),
      flowAngle: clamp(parsed.fa, -20, 20, 0),
      boldWeight: Boolean(parsed.bw),
      brightness: clamp(parsed.b, 50, 160, 122),
      contrast: clamp(parsed.c, 50, 200, 134),
      gamma: clamp(parsed.gm, 50, 180, 82),
      invertTones: Boolean(parsed.iv),
      ratio,
      customRatioW: clamp(parsed.rw, 1, 30, 4),
      customRatioH: clamp(parsed.rh, 1, 30, 5),
      ...(validCodes && validCodes.length > 0 ? { enabledLangs: validCodes } : {}),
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
    color: { dark: '#282521', light: '#fffdfa' },
  })
}
