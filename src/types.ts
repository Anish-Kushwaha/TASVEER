export type Theme = 'light' | 'dark'
export type Tab = 'templates' | 'adjust' | 'text' | 'layers'
export type FrameStyle = 'none' | 'classic-white' | 'fine-line' | 'polaroid' | 'film-strip' | 'double-border'
export type EffectPreset = 'none' | 'warm-ivory' | 'vintage' | 'monochrome' | 'sepia' | 'cinematic' | 'soft-matte' | 'high-contrast'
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
}

export const CATEGORIES = ['All', 'Minimal', 'Vintage', 'Romantic', 'Editorial', 'Film', 'Polaroid', 'Cinematic']

export const TEMPLATES: TemplateItem[] = [
  { name: 'Soft ivory', category: 'Minimal', tone: 'ivory', note: 'A quiet kind of beautiful', bgHex: '#e9dfd2', frameStyle: 'classic-white', effect: 'warm-ivory', effectIntensity: 40, labelColor: '#54473c', thumbLabel: 'a moment' },
  { name: 'Golden hour', category: 'Vintage', tone: 'gold', note: 'Keep this moment close', bgHex: '#c7a77b', frameStyle: 'fine-line', effect: 'vintage', effectIntensity: 60, labelColor: '#3f3021', thumbLabel: 'golden' },
  { name: 'Love letter', category: 'Romantic', tone: 'rose', note: 'You are my favourite place', bgHex: '#ead5d2', frameStyle: 'double-border', effect: 'soft-matte', effectIntensity: 50, labelColor: '#66403d', thumbLabel: 'dear you' },
  { name: 'The weekend', category: 'Editorial', tone: 'paper', note: 'A little piece of forever', bgHex: '#ddd8ce', frameStyle: 'classic-white', effect: 'none', effectIntensity: 0, labelColor: '#3b3730', thumbLabel: 'weekend' },
  { name: '35mm memories', category: 'Film', tone: 'film', note: 'Collected moments', bgHex: '#393b35', frameStyle: 'film-strip', effect: 'cinematic', effectIntensity: 65, labelColor: '#f2e9d9', thumbLabel: '35 mm' },
  { name: 'Sunday journal', category: 'Minimal', tone: 'sage', note: 'Made of little things', bgHex: '#cbd0c2', frameStyle: 'fine-line', effect: 'soft-matte', effectIntensity: 35, labelColor: '#384035', thumbLabel: 'little joys' },
  { name: 'Instant keepsake', category: 'Polaroid', tone: 'polaroid', note: 'Held in time', bgHex: '#f6f3ee', frameStyle: 'polaroid', effect: 'vintage', effectIntensity: 45, labelColor: '#4c453e', thumbLabel: 'keepsake' },
  { name: 'Silver screen', category: 'Cinematic', tone: 'mono', note: 'Quiet light & shadow', bgHex: '#252422', frameStyle: 'fine-line', effect: 'monochrome', effectIntensity: 90, labelColor: '#f0eae3', thumbLabel: 'cinema' },
  { name: 'Sepia postcard', category: 'Vintage', tone: 'sepia', note: 'Wish you were here', bgHex: '#dfd0bc', frameStyle: 'double-border', effect: 'sepia', effectIntensity: 70, labelColor: '#4a392a', thumbLabel: 'postcard' },
]

export const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'No frame' },
  { id: 'classic-white', label: 'Classic mat' },
  { id: 'fine-line', label: 'Fine line' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'film-strip', label: 'Film strip' },
  { id: 'double-border', label: 'Double border' },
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
  fitMode: 'cover' | 'contain'
  photoVisible: boolean
  textLayers: TextLayer[]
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
  visible: true,
  ...overrides,
})

export const DEFAULT_STUDIO_STATE: StudioState = {
  selectedTemplate: 'Soft ivory',
  frameStyle: 'classic-white',
  frameVisible: true,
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
