export type Theme = 'light' | 'dark'
export type Language = 'en' | 'hi'
export type Tab = 'templates' | 'adjust' | 'text' | 'layers'
export type FrameStyle =
  | 'none'
  | 'classic-white'
  | 'fine-line'
  | 'polaroid'
  | 'film-strip'
  | 'double-border'
  | 'scrapbook'
  | 'postcard'
  | 'celebration'
export type EffectPreset =
  | 'none'
  | 'warm-ivory'
  | 'vintage'
  | 'monochrome'
  | 'sepia'
  | 'cinematic'
  | 'soft-matte'
  | 'high-contrast'
export type CollageLayout = 'single' | 'split-v' | 'split-h' | 'grid-4'
export type DecorativeSticker = 'none' | 'sparkles' | 'botanical' | 'heart' | 'stamp' | 'tape'
export type TextAnimation = 'none' | 'fade' | 'rise' | 'drift' | 'typewriter'
export type TextAlign = 'left' | 'center' | 'right'
export type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp'

export interface FontOption {
  id: string
  label: string
  family: string
  sample: string
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'editorial', label: 'Editorial serif', family: "Georgia, 'Times New Roman', serif", sample: 'Aa' },
  { id: 'modern', label: 'Modern sans', family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", sample: 'Aa' },
  { id: 'didot', label: 'Classic display', family: "'Palatino Linotype', 'Book Antiqua', Palatino, serif", sample: 'Aa' },
  { id: 'typewriter', label: 'Typewriter mono', family: "'Courier New', Courier, monospace", sample: 'Aa' },
  { id: 'script', label: 'Handwritten script', family: "'Snell Roundhand', 'Brush Script MT', 'Segoe Script', cursive", sample: 'Aa' },
  { id: 'humanist', label: 'Humanist sans', family: "'Trebuchet MS', 'Gill Sans', 'Lucida Sans', sans-serif", sample: 'Aa' },
]

export const COLOR_PRESETS = [
  '#ffffff',
  '#f6f2ed',
  '#282521',
  '#9b665f',
  '#c7a77b',
  '#626b5e',
  '#393b35',
  '#7d5a5a',
  '#1f2933',
  '#e8c99e',
]

export const RATIOS = [
  { value: '4:5', label: 'Portrait · 4:5' },
  { value: '1:1', label: 'Square · 1:1' },
  { value: '3:2', label: 'Landscape · 3:2' },
  { value: '4:3', label: 'Classic · 4:3' },
  { value: '9:16', label: 'Story · 9:16' },
  { value: '16:9', label: 'Widescreen · 16:9' },
  { value: 'custom', label: 'Custom ratio…' },
]

export const COLLAGE_OPTIONS: { id: CollageLayout; label: string; slots: number }[] = [
  { id: 'single', label: 'Single', slots: 1 },
  { id: 'split-v', label: '2 Side', slots: 2 },
  { id: 'split-h', label: '2 Stack', slots: 2 },
  { id: 'grid-4', label: '4 Grid', slots: 4 },
]

export const DECORATION_OPTIONS: { id: DecorativeSticker; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'botanical', label: 'Botanical' },
  { id: 'heart', label: 'Heart seal' },
  { id: 'stamp', label: 'Post stamp' },
  { id: 'tape', label: 'Corner tape' },
]

export const ANIMATION_OPTIONS: { id: TextAnimation; label: string }[] = [
  { id: 'none', label: 'Static' },
  { id: 'fade', label: 'Fade in' },
  { id: 'rise', label: 'Gentle rise' },
  { id: 'drift', label: 'Soft drift' },
  { id: 'typewriter', label: 'Typewriter' },
]

export interface TextLayer {
  id: string
  text: string
  fontId: string
  size: number // relative to 1000px canvas width
  weight: 400 | 600 | 700
  italic: boolean
  uppercase: boolean
  color: string
  opacity: number // 0..100
  align: TextAlign
  letterSpacing: number // px at 1000px scale
  lineHeight: number // multiplier e.g. 1.2
  x: number // 0..100 (% of canvas width)
  y: number // 0..100 (% of canvas height)
  rotation: number // -180..180 deg
  curve: number // -100..100 arc intensity
  shadow: boolean
  outline: boolean
  outlineColor: string
  bgEnabled: boolean
  bgColor: string
  animation: TextAnimation
  visible: boolean
}

export interface TemplateItem {
  name: string
  category: string
  tone: string
  note: string
  bgHex: string
  frameStyle: FrameStyle
  effect: EffectPreset
  effectIntensity: number
  labelColor: string
  thumbLabel: string
  decoration?: DecorativeSticker
  collageLayout?: CollageLayout
}

export const CATEGORIES = [
  'All',
  'Minimal',
  'Vintage',
  'Romantic',
  'Editorial',
  'Film',
  'Polaroid',
  'Cinematic',
  'Scrapbook',
  'Celebration',
  'Portrait',
  'Collage',
]

export const TEMPLATES: TemplateItem[] = [
  { name: 'Soft ivory', category: 'Minimal', tone: 'ivory', note: 'A quiet kind of beautiful', bgHex: '#e9dfd2', frameStyle: 'classic-white', effect: 'warm-ivory', effectIntensity: 40, labelColor: '#54473c', thumbLabel: 'a moment' },
  { name: 'Golden hour', category: 'Vintage', tone: 'gold', note: 'Keep this moment close', bgHex: '#c7a77b', frameStyle: 'fine-line', effect: 'vintage', effectIntensity: 60, labelColor: '#3f3021', thumbLabel: 'golden' },
  { name: 'Love letter', category: 'Romantic', tone: 'rose', note: 'You are my favourite place', bgHex: '#ead5d2', frameStyle: 'double-border', effect: 'soft-matte', effectIntensity: 50, labelColor: '#66403d', thumbLabel: 'dear you', decoration: 'heart' },
  { name: 'The weekend', category: 'Editorial', tone: 'paper', note: 'A little piece of forever', bgHex: '#ddd8ce', frameStyle: 'classic-white', effect: 'none', effectIntensity: 0, labelColor: '#3b3730', thumbLabel: 'weekend' },
  { name: '35mm memories', category: 'Film', tone: 'film', note: 'Collected moments', bgHex: '#393b35', frameStyle: 'film-strip', effect: 'cinematic', effectIntensity: 65, labelColor: '#f2e9d9', thumbLabel: '35 mm' },
  { name: 'Sunday journal', category: 'Minimal', tone: 'sage', note: 'Made of little things', bgHex: '#cbd0c2', frameStyle: 'fine-line', effect: 'soft-matte', effectIntensity: 35, labelColor: '#384035', thumbLabel: 'little joys', decoration: 'botanical' },
  { name: 'Instant keepsake', category: 'Polaroid', tone: 'polaroid', note: 'Held in time', bgHex: '#f6f3ee', frameStyle: 'polaroid', effect: 'vintage', effectIntensity: 45, labelColor: '#4c453e', thumbLabel: 'keepsake' },
  { name: 'Silver screen', category: 'Cinematic', tone: 'mono', note: 'Quiet light & shadow', bgHex: '#252422', frameStyle: 'fine-line', effect: 'monochrome', effectIntensity: 90, labelColor: '#f0eae3', thumbLabel: 'cinema' },
  { name: 'Sepia postcard', category: 'Vintage', tone: 'sepia', note: 'Wish you were here', bgHex: '#dfd0bc', frameStyle: 'postcard', effect: 'sepia', effectIntensity: 70, labelColor: '#4a392a', thumbLabel: 'postcard', decoration: 'stamp' },
  { name: 'Paper scrapbook', category: 'Scrapbook', tone: 'ivory', note: 'Taped with care', bgHex: '#ede6dc', frameStyle: 'scrapbook', effect: 'warm-ivory', effectIntensity: 35, labelColor: '#504237', thumbLabel: 'scrapbook', decoration: 'tape' },
  { name: 'Evening toast', category: 'Celebration', tone: 'gold', note: 'Cheers to this day', bgHex: '#2b2521', frameStyle: 'celebration', effect: 'high-contrast', effectIntensity: 30, labelColor: '#f2dfc0', thumbLabel: 'cheers', decoration: 'sparkles' },
  { name: 'Gallery portrait', category: 'Portrait', tone: 'paper', note: 'Timeless frame', bgHex: '#ece8e1', frameStyle: 'double-border', effect: 'soft-matte', effectIntensity: 25, labelColor: '#332f2b', thumbLabel: 'portrait' },
  { name: 'Diptych story', category: 'Collage', tone: 'sage', note: 'Two frames, one memory', bgHex: '#e3e4dc', frameStyle: 'classic-white', effect: 'warm-ivory', effectIntensity: 30, labelColor: '#384035', thumbLabel: 'diptych', collageLayout: 'split-v' },
  { name: 'Four seasons', category: 'Collage', tone: 'rose', note: 'Gathered together', bgHex: '#efe6e2', frameStyle: 'classic-white', effect: 'soft-matte', effectIntensity: 25, labelColor: '#5a3d3a', thumbLabel: '4-grid', collageLayout: 'grid-4' },
]

export const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'No frame' },
  { id: 'classic-white', label: 'Classic mat' },
  { id: 'fine-line', label: 'Fine line' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'film-strip', label: 'Film strip' },
  { id: 'double-border', label: 'Double border' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'postcard', label: 'Postcard' },
  { id: 'celebration', label: 'Celebration' },
]

export const EFFECT_OPTIONS: { id: EffectPreset; label: string }[] = [
  { id: 'none', label: 'Original' },
  { id: 'warm-ivory', label: 'Warm ivory' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'monochrome', label: 'Monochrome' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'soft-matte', label: 'Soft matte' },
  { id: 'high-contrast', label: 'High contrast' },
]

export interface StudioState {
  selectedTemplate: string
  frameStyle: FrameStyle
  frameVisible: boolean
  decoration: DecorativeSticker
  decorationVisible: boolean
  collageLayout: CollageLayout
  effect: EffectPreset
  effectIntensity: number
  brightness: number
  contrast: number
  saturation: number
  warmth: number
  grain: number
  vignette: number
  zoom: number
  rotation: number
  flipX: boolean
  flipY: boolean
  panX: number // -100..100 (% offset)
  panY: number // -100..100 (% offset)
  ratio: string
  customRatioW: number
  customRatioH: number
  fitMode: 'cover' | 'contain'
  photoVisible: boolean
  textLayers: TextLayer[]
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

export function getCollageSlotCount(layout: CollageLayout): number {
  return COLLAGE_OPTIONS.find(o => o.id === layout)?.slots ?? 1
}

export const createTextLayer = (overrides: Partial<TextLayer> = {}): TextLayer => ({
  id: `txt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
  text: 'Har Tasveer Mein Ek Kahani',
  fontId: 'editorial',
  size: 46,
  weight: 400,
  italic: true,
  uppercase: false,
  color: '#ffffff',
  opacity: 96,
  align: 'center',
  letterSpacing: 0.5,
  lineHeight: 1.25,
  x: 50,
  y: 82,
  rotation: 0,
  curve: 0,
  shadow: true,
  outline: false,
  outlineColor: '#282521',
  bgEnabled: false,
  bgColor: '#282521',
  animation: 'none',
  visible: true,
  ...overrides,
})

export const DEFAULT_STUDIO_STATE: StudioState = {
  selectedTemplate: 'Soft ivory',
  frameStyle: 'classic-white',
  frameVisible: true,
  decoration: 'none',
  decorationVisible: true,
  collageLayout: 'single',
  effect: 'warm-ivory',
  effectIntensity: 40,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  grain: 0,
  vignette: 0,
  zoom: 100,
  rotation: 0,
  flipX: false,
  flipY: false,
  panX: 0,
  panY: 0,
  ratio: '4:5',
  customRatioW: 4,
  customRatioH: 5,
  fitMode: 'cover',
  photoVisible: true,
  textLayers: [],
}

export interface LocalProjectRecord {
  id: string
  name: string
  updatedAt: number
  state: StudioState
  photoDataUrl?: string | null
  fileName?: string
  version: 1
}
