import { renderComposition } from '../canvas/renderComposition'
import type { ExportFormat, LocalProjectRecord, StudioState } from '../types'

function extensionForFormat(format: ExportFormat): string {
  if (format === 'image/png') return 'png'
  if (format === 'image/webp') return 'webp'
  return 'jpg'
}

export async function loadImageElement(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return null
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not decode image'))
    img.src = src
  })
}

export async function renderToBlob(
  state: StudioState,
  photoSources: string | (string | null)[] | null,
  format: ExportFormat,
  targetWidth = 1600,
  quality = 0.94,
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const list = Array.isArray(photoSources) ? photoSources : [photoSources]
  const images = await Promise.all(list.map(src => loadImageElement(src)))
  const canvas = document.createElement('canvas')
  renderComposition(canvas, state, images, targetWidth, 1)
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('Export failed. Try another format.'))),
      format,
      format === 'image/png' ? undefined : quality,
    )
  })
  return {
    blob,
    filename: `tasveer-creation.${extensionForFormat(format)}`,
    width: canvas.width,
    height: canvas.height,
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export async function shareOrDownload(blob: Blob, filename: string, title = 'TASVEER Creation'): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], filename, { type: blob.type || 'image/jpeg' })
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title,
        text: 'Created privately with TASVEER — Har Tasveer Mein Ek Kahani.',
        files: [file],
      })
      return 'shared'
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'shared'
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function exportMemoryCardHtml(
  state: StudioState,
  photoSources: string | (string | null)[] | null,
  title = 'A TASVEER Moment',
): Promise<void> {
  // Bake base composition without animated layers when any text layer uses animation
  const hasAnim = state.textLayers.some(l => l.visible && l.animation !== 'none' && l.text.trim())
  const staticState = hasAnim
    ? { ...state, textLayers: state.textLayers.filter(l => l.animation === 'none') }
    : state
  const { blob } = await renderToBlob(staticState, photoSources, 'image/jpeg', 1400, 0.9)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not encode memory card'))
    reader.readAsDataURL(blob)
  })
  const safeTitle = escapeHtml(title)
  const primaryNote = state.textLayers[0]?.text ? escapeHtml(state.textLayers[0].text) : 'Har Tasveer Mein Ek Kahani.'
  const animatedOverlay = hasAnim
    ? state.textLayers
        .filter(l => l.visible && l.animation !== 'none' && l.text.trim())
        .map(l => {
          const animClass = `anim-${l.animation}`
          return `<div class="overlay-text ${animClass}" style="left:${l.x}%;top:${l.y}%;color:${escapeHtml(l.color)};opacity:${l.opacity / 100};font-weight:${l.weight};font-style:${l.italic ? 'italic' : 'normal'};text-align:${l.align};transform:translate(-50%,-50%) rotate(${l.rotation}deg)">${escapeHtml(l.uppercase ? l.text.toUpperCase() : l.text)}</div>`
        })
        .join('')
    : ''

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle} — TASVEER</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f6f2ed;color:#282521;font-family:Georgia,'Times New Roman',serif}
  .card{max-width:520px;width:100%;background:#fffdfa;border:1px solid #eae4dc;border-radius:10px;padding:18px;box-shadow:0 20px 55px rgba(48,36,28,.1);text-align:center}
  .stage{position:relative;overflow:hidden;border-radius:4px}
  img{width:100%;height:auto;display:block}
  .overlay-text{position:absolute;max-width:86%;text-shadow:0 2px 10px rgba(0,0,0,.38);font-size:clamp(16px,4.5vw,28px);line-height:1.25;white-space:pre-line}
  .anim-fade{animation:tFade 1.1s ease-out both}
  .anim-rise{animation:tRise 1.1s cubic-bezier(.22,1,.36,1) both}
  .anim-drift{animation:tDrift 1.1s cubic-bezier(.22,1,.36,1) both}
  .anim-typewriter{animation:tFade .9s ease-out both}
  @keyframes tFade{from{opacity:0}to{opacity:1}}
  @keyframes tRise{from{opacity:0;margin-top:20px}to{opacity:1;margin-top:0}}
  @keyframes tDrift{from{opacity:0;margin-left:-24px}to{opacity:1;margin-left:0}}
  @media(prefers-reduced-motion:reduce){.overlay-text{animation:none!important}}
  h1{font-size:20px;font-weight:500;margin:18px 0 6px}
  p{margin:0;color:#7e756c;font-size:13px;font-style:italic}
  footer{margin-top:16px;padding-top:12px;border-top:1px solid #eae4dc;font:600 9px system-ui,sans-serif;letter-spacing:1.6px;color:#9b665f;text-transform:uppercase}
</style>
</head>
<body>
  <article class="card">
    <div class="stage">
      <img src="${dataUrl}" alt="${safeTitle}" />
      ${animatedOverlay}
    </div>
    <h1>${safeTitle}</h1>
    <p>${primaryNote}</p>
    <footer>Created offline with TASVEER · Zero cloud uploads</footer>
  </article>
</body>
</html>`
  const htmlBlob = new Blob([html], { type: 'text/html;charset=utf-8' })
  downloadBlob(htmlBlob, 'tasveer-memory-card.html')
}

export function exportProjectJson(record: Omit<LocalProjectRecord, 'id'>) {
  const json = JSON.stringify({ ...record, version: 1 }, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  downloadBlob(blob, `${(record.name || 'tasveer-project').toLowerCase().replace(/[^a-z0-9-_]+/g, '-')}.tasveer.json`)
}

export function isWebpSupported(): boolean {
  try {
    const c = document.createElement('canvas')
    return c.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
}
