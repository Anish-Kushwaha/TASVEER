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
  photoUrl: string | null,
  format: ExportFormat,
  targetWidth = 1600,
  quality = 0.94,
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const image = await loadImageElement(photoUrl)
  const canvas = document.createElement('canvas')
  renderComposition(canvas, state, image, targetWidth)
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

function escapeHtml(text: string): string {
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
  title = 'A TASVEER Moment',
): Promise<void> {
  const { blob } = await renderToBlob(state, photoUrl, 'image/jpeg', 1400, 0.9)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not encode memory card'))
    reader.readAsDataURL(blob)
  })
  const safeTitle = escapeHtml(title)
  const note = state.textLayers[0]?.text ? escapeHtml(state.textLayers[0].text) : 'Har Tasveer Mein Ek Kahani.'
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
  img{width:100%;height:auto;border-radius:4px;display:block}
  h1{font-size:20px;font-weight:500;margin:18px 0 6px}
  p{margin:0;color:#7e756c;font-size:13px;font-style:italic}
  footer{margin-top:16px;padding-top:12px;border-top:1px solid #eae4dc;font:600 9px system-ui,sans-serif;letter-spacing:1.6px;color:#9b665f;text-transform:uppercase}
</style>
</head>
<body>
  <article class="card">
    <img src="${dataUrl}" alt="${safeTitle}" />
    <h1>${safeTitle}</h1>
    <p>${note}</p>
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
