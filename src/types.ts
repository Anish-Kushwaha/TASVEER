export type Theme = 'light' | 'dark'
export type UiLanguage = 'en' | 'hi'
export type Tab = 'words' | 'style' | 'photo' | 'export'
export type PortraitMode = 'color-words' | 'sculpted-ink' | 'contour-sharp' | 'micro-dense'
export type MixMode = 'diverse' | 'sequence' | 'mixed' | 'bands'
export type DemoPortrait = 'portrait' | 'couple'
export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp'

export interface PalettePreset {
  id: string
  label: string
  colorMode: 'photo' | 'mono'
  inkHex: string
  accentHex: string
  bgHex: string
}

export const PALETTE_PRESETS: PalettePreset[] = [
  { id: 'photo-dark', label: 'Photo · Dark', colorMode: 'photo', inkHex: '#f5efe6', accentHex: '#d69b91', bgHex: '#0d0c0b' },
  { id: 'photo-ivory', label: 'Photo · Ivory', colorMode: 'photo', inkHex: '#282521', accentHex: '#9b665f', bgHex: '#f6f2ed' },
  { id: 'ivory-glow', label: 'Ivory Glow', colorMode: 'mono', inkHex: '#f6eee3', accentHex: '#d4b48c', bgHex: '#100e0d' },
  { id: 'gold-noir', label: 'Gold Noir', colorMode: 'mono', inkHex: '#e8c27a', accentHex: '#fff0cc', bgHex: '#0f0d0a' },
  { id: 'rose-quartz', label: 'Rose Quartz', colorMode: 'mono', inkHex: '#e5aca2', accentHex: '#fff1ed', bgHex: '#1b1414' },
  { id: 'obsidian-ink', label: 'Obsidian Print', colorMode: 'mono', inkHex: '#1d1a17', accentHex: '#5a433d', bgHex: '#f7f3ed' },
  { id: 'sepia-print', label: 'Vintage Sepia', colorMode: 'mono', inkHex: '#5a3d28', accentHex: '#9c6e46', bgHex: '#efe5d4' },
  { id: 'emerald-ink', label: 'Midnight Sage', colorMode: 'mono', inkHex: '#b8cfb7', accentHex: '#f1f5ec', bgHex: '#101713' },
]

export const BG_SWATCHES = ['#0d0c0b', '#1b1615', '#101713', '#151821', '#f6f2ed', '#efe5d4', '#ffffff']

export const RATIOS = [
  { value: '4:5', label: 'Portrait · 4:5' },
  { value: '3:4', label: 'Poster · 3:4' },
  { value: '1:1', label: 'Square · 1:1' },
  { value: '9:16', label: 'Story · 9:16' },
  { value: '3:2', label: 'Landscape · 3:2' },
  { value: '16:9', label: 'Wide · 16:9' },
  { value: 'custom', label: 'Custom ratio…' },
]

export const MODE_OPTIONS: { id: PortraitMode; label: string; desc: string }[] = [
  { id: 'color-words', label: 'Color Text', desc: 'Full photo colors built from words' },
  { id: 'sculpted-ink', label: 'Sculpted Ink', desc: 'One ink color sculpted by light & shade' },
  { id: 'contour-sharp', label: 'Contour Sharp', desc: 'Boosted edges for unmistakable faces' },
  { id: 'micro-dense', label: 'Micro Text', desc: 'Ultra-fine dense multilingual carpet' },
]

export interface StudioState {
  phraseInput: string
  enabledLangs: string[]
  translations: Record<string, string>
  customLines: string
  mode: PortraitMode
  mixMode: MixMode
  paletteId: string
  colorMode: 'photo' | 'mono'
  inkHex: string
  bgHex: string
  fontSize: number // px at 1000px canvas width (7..26)
  lineDensity: number // line-height multiplier * 100 (85..150)
  edgeBoost: number // 0..100 Sobel facial contour emphasis
  flowAngle: number // -20..20 degrees
  boldWeight: boolean
  brightness: number // 50..160
  contrast: number // 50..200
  gamma: number // 50..180 (/100)
  invertTones: boolean
  underlayOpacity: number // 0..25 (0 = 100% pure text!)
  zoom: number // 100..260
  panX: number // -80..80
  panY: number // -80..80
  rotation: number // 0, 90, 180, 270
  flipX: boolean
  ratio: string
  customRatioW: number
  customRatioH: number
  showCaption: boolean
  captionText: string
  demoPortrait: DemoPortrait
}

export function parseAspectRatio(state: Pick<StudioState, 'ratio' | 'customRatioW' | 'customRatioH'>): [number, number] {
  if (state.ratio === 'custom') {
    const w = Math.max(1, Math.min(30, Number(state.customRatioW) || 4))
    const h = Math.max(1, Math.min(30, Number(state.customRatioH) || 5))
    return [w, h]
  }
  const parts = state.ratio.split(':').map(Number)
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) return [parts[0], parts[1]]
  return [4, 5]
}

export interface LocalProjectRecord {
  id: string
  name: string
  updatedAt: number
  state: StudioState
  photoDataUrl?: string | null
  fileName?: string
  version: 2
}
