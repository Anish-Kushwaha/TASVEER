import { renderTextPortrait, renderTextPortraitSvg } from '../canvas/textPortraitEngine'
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

export async function renderPortraitToBlob(
  state: StudioState,
  photoUrl: string | null,
  format: ExportFormat,
  targetWidth = 2200,
  quality = 0.94,
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const image = await loadImageElement(photoUrl)
  const canvas = document.createElement('canvas')
  renderTextPortrait(canvas, state, image, targetWidth, false)
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('Export failed. Try another format.'))),
      format,
      format === 'image/png' ? undefined : quality,
    )
  })
  return {
    blob,
    filename: `tasveer-text-portrait.${extensionForFormat(format)}`,
    width: canvas.width,
    height: canvas.height,
  }
}

export async function exportPortraitSvg(state: StudioState, photoUrl: string | null, targetWidth = 1200): Promise<void> {
  const image = await loadImageElement(photoUrl)
  const svg = renderTextPortraitSvg(state, image, targetWidth)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  downloadBlob(blob, 'tasveer-text-portrait.svg')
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

export async function shareOrDownload(blob: Blob, filename: string, title = 'TASVEER Text Portrait'): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], filename, { type: blob.type || 'image/png' })
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title,
        text: 'Built completely from multilingual words with TASVEER — Har Tasveer Mein Ek Kahani.',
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
  photoUrl: string | null,
  title = 'A TASVEER Text Portrait',
): Promise<void> {
  const { blob } = await renderPortraitToBlob(state, photoUrl, 'image/png', 1800, 0.94)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not encode memory card'))
    reader.readAsDataURL(blob)
  })
  const safeTitle = escapeHtml(title)
  const safePhrase = escapeHtml(state.phraseInput || 'Har Tasveer Mein Ek Kahani.')
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle} — TASVEER</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#12100f;color:#f5efe6;font-family:Georgia,'Times New Roman',serif}
  .card{max-width:560px;width:100%;background:#1a1715;border:1px solid #35302c;border-radius:10px;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.45);text-align:center}
  img{width:100%;height:auto;border-radius:4px;display:block;animation:reveal 1s ease-out both}
  @keyframes reveal{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:scale(1)}}
  @media(prefers-reduced-motion:reduce){img{animation:none!important}}
  h1{font-size:19px;font-weight:500;margin:18px 0 6px}
  p{margin:0;color:#b8afa5;font-size:13px;font-style:italic}
  footer{margin-top:16px;padding-top:12px;border-top:1px solid #35302c;font:600 9px system-ui,sans-serif;letter-spacing:1.6px;color:#d69b91;text-transform:uppercase}
</style>
</head>
<body>
  <article class="card">
    <img src="${dataUrl}" alt="${safeTitle}" />
    <h1>${safeTitle}</h1>
    <p>${safePhrase}</p>
    <footer>Built purely from multilingual text with TASVEER · Zero cloud uploads</footer>
  </article>
</body>
</html>`
  const htmlBlob = new Blob([html], { type: 'text/html;charset=utf-8' })
  downloadBlob(htmlBlob, 'tasveer-text-portrait.html')
}

export function exportProjectJson(record: Omit<LocalProjectRecord, 'id'>) {
  const json = JSON.stringify({ ...record, version: 2 }, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  downloadBlob(blob, `${(record.name || 'tasveer-portrait').toLowerCase().replace(/[^a-z0-9-_]+/g, '-')}.tasveer.json`)
}

export function isWebpSupported(): boolean {
  try {
    const c = document.createElement('canvas')
    return c.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
}
