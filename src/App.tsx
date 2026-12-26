import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Aperture, ArrowRight, Check, CloudOff, Copy, Download, Eye, FileCode2,
  FlipHorizontal, FolderOpen, Heart, ImagePlus, Languages, LockKeyhole, Moon,
  QrCode, Redo2, RotateCw, Save, Share2, SlidersHorizontal, Sparkles, Sun,
  Trash2, Undo2, Wand2, ZoomIn,
} from 'lucide-react'
import { renderTextPortrait } from './canvas/textPortraitEngine'
import { DEFAULT_PORTRAIT_STATE } from './data/defaults'
import {
  MULTILINGUAL_SCRIPTS, PHRASE_PACKS, autoTranslateOffline,
} from './data/multilingual'
import { t } from './i18n'
import {
  BG_SWATCHES, MODE_OPTIONS, PALETTE_PRESETS, RATIOS,
  type DemoPortrait, type LocalProjectRecord, type MixMode, type StudioState,
  type Tab, type Theme, type UiLanguage,
} from './types'
import {
  downloadBlob, exportMemoryCardHtml, exportPortraitSvg, exportProjectJson,
  isWebpSupported, loadImageElement, renderPortraitToBlob, shareOrDownload,
} from './utils/export'
import { buildPresetShareUrl, decodeDesignConfig, renderPresetQrDataUrl } from './utils/presetQr'
import { deleteLocalProject, listLocalProjects, saveLocalProject } from './utils/storage'

const MAX_HISTORY = 35

function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('tasveer-theme') === 'dark' ? 'dark' : 'light'))
  const [lang, setLang] = useState<UiLanguage>(() => (localStorage.getItem('tasveer-lang') === 'hi' ? 'hi' : 'en'))
  const [tab, setTab] = useState<Tab>('words')
  const [studio, setStudio] = useState<StudioState>(DEFAULT_PORTRAIT_STATE)
  const [past, setPast] = useState<StudioState[]>([])
  const [future, setFuture] = useState<StudioState[]>([])

  const [photo, setPhoto] = useState<string | null>(null)
  const [photoEl, setPhotoEl] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [peekOriginal, setPeekOriginal] = useState(false)
  const [viewZoom, setViewZoom] = useState(1)
  const [viewPan, setViewPan] = useState({ x: 0, y: 0 })
  const [liveWidth, setLiveWidth] = useState<1600 | 2400>(1600)
  const [langQuery, setLangQuery] = useState('')

  const [exportWidth, setExportWidth] = useState(3200)
  const [exporting, setExporting] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [presetUrl, setPresetUrl] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [matchNotice, setMatchNotice] = useState<string>('')

  const [savedProjects, setSavedProjects] = useState<LocalProjectRecord[]>([])
  const [projectName, setProjectName] = useState('My text portrait')
  const [saveWithPhoto, setSaveWithPhoto] = useState(false)

  const webpOk = useMemo(() => isWebpSupported(), [])
  const inputRef = useRef<HTMLInputElement>(null)
  const importProjectRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchStartDistRef = useRef<number | null>(null)
  const pinchStartZoomRef = useRef<number>(1)
  const dragRef = useRef<{ mode: 'view' | 'photo'; startX: number; startY: number; origX: number; origY: number; snapshot: StudioState } | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(prev => (prev === msg ? null : prev)), 2800)
  }, [])

  const updateStudio = useCallback((updater: (prev: StudioState) => StudioState, recordHistory = true) => {
    setStudio(prev => {
      const next = updater(prev)
      if (recordHistory) {
        setPast(p => [...p.slice(-(MAX_HISTORY - 1)), prev])
        setFuture([])
      }
      return next
    })
  }, [])

  const undo = useCallback(() => {
    setPast(prevPast => {
      if (!prevPast.length) return prevPast
      const previous = prevPast[prevPast.length - 1]
      setFuture(f => [studio, ...f].slice(0, MAX_HISTORY))
      setStudio(previous)
      return prevPast.slice(0, -1)
    })
  }, [studio])

  const redo = useCallback(() => {
    setFuture(prevFuture => {
      if (!prevFuture.length) return prevFuture
      const next = prevFuture[0]
      setPast(p => [...p.slice(-(MAX_HISTORY - 1)), studio])
      setStudio(next)
      return prevFuture.slice(1)
    })
  }, [studio])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('tasveer-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('tasveer-lang', lang)
  }, [lang])

  useEffect(() => {
    listLocalProjects().then(setSavedProjects).catch(() => {})
  }, [])

  useEffect(() => {
    if (!window.location.hash.includes('preset=')) return
    const decoded = decodeDesignConfig(window.location.hash)
    if (decoded) {
      setStudio(prev => ({ ...prev, ...decoded }))
      showToast('Applied shared portrait style recipe.')
    }
  }, [showToast])

  useEffect(() => {
    if (!photo) { setPhotoEl(null); return }
    let cancelled = false
    loadImageElement(photo)
      .then(img => { if (!cancelled) setPhotoEl(img) })
      .catch(() => { if (!cancelled) showToast('Could not decode this image file.') })
    return () => { cancelled = true }
  }, [photo, showToast])

  useEffect(() => () => { if (photo && photo.startsWith('blob:')) URL.revokeObjectURL(photo) }, [photo])

  // Render live text portrait preview smoothly via rAF at crisp high resolution
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const raf = window.requestAnimationFrame(() => {
      renderTextPortrait(canvas, studio, photoEl, liveWidth, peekOriginal)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [studio, photoEl, peekOriginal, liveWidth])

  // Generate QR recipe when Save tab opens or style changes
  useEffect(() => {
    if (tab !== 'export') return
    const url = buildPresetShareUrl(studio)
    setPresetUrl(url)
    let cancelled = false
    renderPresetQrDataUrl(url)
      .then(dataUrl => { if (!cancelled) setQrDataUrl(dataUrl) })
      .catch(() => { if (!cancelled) setQrDataUrl(null) })
    return () => { cancelled = true }
  }, [tab, studio])

  // Keyboard Undo/Redo shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      if (typing) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo])

  function handleFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a valid image file.')
      return
    }
    if (file.size > 25 * 1024 * 1024) {
      showToast('Please choose an image smaller than 25 MB.')
      return
    }
    const url = URL.createObjectURL(file)
    setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return url })
    setFileName(file.name)
    showToast('Portrait converted to pure text locally.')
  }

  function applyPack(packId: string) {
    const pack = PHRASE_PACKS.find(p => p.id === packId)
    if (!pack) return
    const count = Object.values(pack.translations).filter(Boolean).length
    updateStudio(prev => ({
      ...prev,
      phraseInput: pack.label,
      translations: { ...pack.translations },
    }))
    setMatchNotice(`Loaded "${pack.label}" across ${count} languages offline.`)
  }

  function handleAutoTranslate() {
    const result = autoTranslateOffline(studio.phraseInput)
    const count = Object.values(result.translations).filter(Boolean).length
    if (result.matched === 'pack') {
      updateStudio(prev => ({ ...prev, translations: { ...result.translations } }))
      setMatchNotice(`Matched an offline multilingual pack across ${count} languages.`)
      showToast(`Auto-filled ${count} languages offline!`)
    } else if (result.matched === 'glossary') {
      updateStudio(prev => ({ ...prev, translations: { ...result.translations } }))
      setMatchNotice(`Matched offline word glossary across ${count} languages.`)
      showToast('Filled matching glossary words!')
    } else {
      updateStudio(prev => ({
        ...prev,
        translations: { ...prev.translations, en: studio.phraseInput.trim() },
      }))
      setMatchNotice('Custom phrase kept as-is (zero online API). Edit any language box below to add its translation.')
      showToast('Custom phrase updated — edit any language below.')
    }
  }

  function toggleLangCode(code: string) {
    updateStudio(prev => {
      const exists = prev.enabledLangs.includes(code)
      if (exists && prev.enabledLangs.length <= 1) return prev
      const next = exists ? prev.enabledLangs.filter(c => c !== code) : [...prev.enabledLangs, code]
      return { ...prev, enabledLangs: next }
    })
  }

  function applyPalette(paletteId: string) {
    const p = PALETTE_PRESETS.find(item => item.id === paletteId)
    if (!p) return
    updateStudio(prev => ({
      ...prev,
      paletteId: p.id,
      colorMode: p.colorMode,
      inkHex: p.inkHex,
      bgHex: p.bgHex,
    }))
  }

  function clampZoom(z: number) {
    return Math.max(1, Math.min(8, Math.round(z * 100) / 100))
  }

  function setZoomClean(z: number) {
    const next = clampZoom(z)
    setViewZoom(next)
    if (next <= 1.01) setViewPan({ x: 0, y: 0 })
  }

  function resetAll() {
    setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return null })
    setFileName('')
    setViewZoom(1)
    setViewPan({ x: 0, y: 0 })
    setMatchNotice('')
    updateStudio(() => DEFAULT_PORTRAIT_STATE)
    showToast('Studio reset.')
  }

  function onCanvasWheel(e: React.WheelEvent<HTMLDivElement>) {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.35 : -0.35
    setZoomClean(viewZoom + delta * Math.max(1, viewZoom * 0.45))
  }

  function onCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values())
      pinchStartDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      pinchStartZoomRef.current = viewZoom
      dragRef.current = null
      return
    }
    if (viewZoom > 1.01) {
      dragRef.current = { mode: 'view', startX: e.clientX, startY: e.clientY, origX: viewPan.x, origY: viewPan.y, snapshot: studio }
    } else {
      dragRef.current = { mode: 'photo', startX: e.clientX, startY: e.clientY, origX: studio.panX, origY: studio.panY, snapshot: studio }
    }
  }

  function onCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values())
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      setZoomClean(pinchStartZoomRef.current * (dist / pinchStartDistRef.current))
      return
    }
    const d = dragRef.current
    const canvas = canvasRef.current
    if (!d || !canvas) return
    if (d.mode === 'view') {
      setViewPan({
        x: Math.round(d.origX + (e.clientX - d.startX)),
        y: Math.round(d.origY + (e.clientY - d.startY)),
      })
      return
    }
    const rect = canvas.getBoundingClientRect()
    const dx = ((e.clientX - d.startX) / rect.width) * 100
    const dy = ((e.clientY - d.startY) / rect.height) * 100
    setStudio(prev => ({
      ...prev,
      panX: Math.max(-70, Math.min(70, Math.round((d.origX + dx) * 10) / 10)),
      panY: Math.max(-70, Math.min(70, Math.round((d.origY + dy) * 10) / 10)),
    }))
  }

  function onCanvasPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) pinchStartDistRef.current = null
    const d = dragRef.current
    if (!d) return
    if (d.mode === 'photo') {
      setPast(p => [...p.slice(-(MAX_HISTORY - 1)), d.snapshot])
      setFuture([])
    }
    dragRef.current = null
  }

  async function doExport(format: 'image/png' | 'image/jpeg' | 'image/webp') {
    setExporting(true)
    try {
      const { blob, filename } = await renderPortraitToBlob(studio, photo, format, exportWidth, 0.94)
      downloadBlob(blob, filename)
      showToast(`Exported ${filename} (EXIF stripped).`)
    } catch {
      showToast('Export failed — try a slightly smaller width.')
    } finally {
      setExporting(false)
    }
  }

  async function doExportSvg() {
    setExporting(true)
    try {
      await exportPortraitSvg(studio, photo, 1200)
      showToast('Exported scalable vector SVG portrait!')
    } catch {
      showToast('SVG export failed.')
    } finally {
      setExporting(false)
    }
  }

  async function doShare() {
    setExporting(true)
    try {
      const { blob, filename } = await renderPortraitToBlob(studio, photo, 'image/png', exportWidth, 0.94)
      const out = await shareOrDownload(blob, filename)
      showToast(out === 'shared' ? 'Opened device share sheet.' : `Downloaded ${filename}.`)
    } catch {
      showToast('Could not share image.')
    } finally {
      setExporting(false)
    }
  }

  async function doExportHtml() {
    setExporting(true)
    try {
      await exportMemoryCardHtml(studio, photo, projectName || 'TASVEER Text Portrait')
      showToast('Downloaded offline HTML poster!')
    } catch {
      showToast('Could not create HTML poster.')
    } finally {
      setExporting(false)
    }
  }

  async function handleSaveProject() {
    try {
      let photoDataUrl: string | null = null
      if (photo && saveWithPhoto) {
        const blob = await (await fetch(photo)).blob()
        photoDataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader()
          r.onload = () => resolve(String(r.result))
          r.onerror = () => reject(new Error('read fail'))
          r.readAsDataURL(blob)
        })
      }
      const record: LocalProjectRecord = {
        id: `tp_${Date.now().toString(36)}`,
        name: projectName.trim() || 'My text portrait',
        updatedAt: Date.now(),
        state: studio,
        photoDataUrl,
        fileName: saveWithPhoto ? fileName : '',
        version: 2,
      }
      await saveLocalProject(record)
      setSavedProjects(await listLocalProjects())
      showToast('Saved locally on this device.')
    } catch {
      showToast('Could not save locally.')
    }
  }

  function handleLoadProject(record: LocalProjectRecord) {
    if (!record?.state || !Array.isArray((record.state as StudioState).enabledLangs)) {
      showToast('Older v1 project format — cannot open as text portrait.')
      return
    }
    setStudio({ ...DEFAULT_PORTRAIT_STATE, ...record.state })
    setProjectName(record.name)
    if (record.photoDataUrl) {
      setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return record.photoDataUrl ?? null })
      setFileName(record.fileName || 'Saved portrait')
    }
    showToast(`Opened "${record.name}".`)
  }

  function handleImportFile(file?: File) {
    if (!file) return
    const r = new FileReader()
    r.onload = () => {
      try {
        handleLoadProject(JSON.parse(String(r.result)) as LocalProjectRecord)
      } catch {
        showToast('Invalid TASVEER project file.')
      }
    }
    r.readAsText(file)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="TASVEER home">
          <span className="brand-mark"><Aperture size={21} strokeWidth={1.8} /></span>
          <span className="brand-name">tasveer<span className="brand-dot">.</span><small>{t(lang, 'brandSub')}</small></span>
        </a>
        <div className="top-actions">
          <span className="free-pill"><span /> {t(lang, 'alwaysFree')}</span>
          <button className="lang-button" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} aria-label="Switch UI language">
            <Languages size={14} /> {lang === 'en' ? 'हि' : 'EN'}
          </button>
          <button className="icon-button theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle colour theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      <main>
        <section className="welcome-row" id="studio">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {t(lang, 'eyebrow')}</div>
            <h1>{t(lang, 'heroStart')} <em>{t(lang, 'heroEm')}</em></h1>
            <p className="welcome-copy">{t(lang, 'heroCopy')}</p>
          </div>
          <div className="welcome-note"><Heart size={15} /> {t(lang, 'heroNote')}</div>
        </section>

        <section className="studio-layout" aria-label="Multilingual text portrait studio">
          <div className="editor-panel">
            <div className="panel-heading">
              <div><span className="step-label">{t(lang, 'stepCanvas')}</span><h2>{t(lang, 'canvasTitle')}</h2></div>
              <div className="canvas-actions">
                <button
                  className={`mini-chip ${peekOriginal ? 'chip-active' : ''}`}
                  onPointerDown={() => setPeekOriginal(true)}
                  onPointerUp={() => setPeekOriginal(false)}
                  onPointerLeave={() => setPeekOriginal(false)}
                  onPointerCancel={() => setPeekOriginal(false)}
                  title={t(lang, 'peekPhoto')}
                >
                  <Eye size={13} /> Peek
                </button>
                <button className="icon-button small" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={14} /></button>
                <button className="icon-button small" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={14} /></button>
                <button className="subtle-button" onClick={resetAll}><RotateCw size={14} /> {t(lang, 'reset')}</button>
              </div>
            </div>

            <div
              className={`canvas-stage portrait-stage ${dragOver ? 'stage-dragover' : ''} ${viewZoom > 1.01 ? 'stage-zoomed' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]) }}
              onWheel={onCanvasWheel}
              onDoubleClick={() => setZoomClean(viewZoom > 1.5 ? 1 : 3)}
            >
              <canvas
                ref={canvasRef}
                className="live-canvas"
                style={{
                  transform: viewZoom > 1.01 ? `translate(${viewPan.x}px, ${viewPan.y}px) scale(${viewZoom})` : undefined,
                  transformOrigin: 'center center',
                  cursor: viewZoom > 1.01 ? 'grab' : 'move',
                }}
                aria-label="Multilingual text portrait preview built completely out of words"
                onPointerDown={onCanvasPointerDown}
                onPointerMove={onCanvasPointerMove}
                onPointerUp={onCanvasPointerUp}
                onPointerCancel={onCanvasPointerUp}
              />
            </div>

            <div className="inspect-bar">
              <span className="inspect-label"><ZoomIn size={13} /> Zoom:</span>
              <button className="mini-chip" onClick={() => setZoomClean(viewZoom - 0.5)} disabled={viewZoom <= 1} aria-label="Zoom out">−</button>
              <input
                type="range"
                className="zoom-slider-inline"
                min="1"
                max="8"
                step="0.1"
                value={viewZoom}
                onChange={e => setZoomClean(Number(e.target.value))}
                aria-label="Zoom level"
              />
              <button className="mini-chip" onClick={() => setZoomClean(viewZoom + 0.5)} disabled={viewZoom >= 8} aria-label="Zoom in">+</button>
              <span className="zoom-readout">{viewZoom.toFixed(1)}×</span>
              {viewZoom > 1.01 && <button className="mini-chip" onClick={() => setZoomClean(1)}>Reset</button>}
              <button
                className={`mini-chip ${liveWidth === 2400 ? 'chip-active' : ''}`}
                onClick={() => setLiveWidth(w => (w === 1600 ? 2400 : 1600))}
                title="Toggle live canvas backing resolution (1600px HD vs 2400px Ultra HD)"
              >
                {liveWidth === 2400 ? 'Ultra 2.4K' : 'HD 1.6K'}
              </button>
              <span className="inspect-count">{studio.enabledLangs.length} langs · {studio.underlayOpacity === 0 ? 'pure text' : `${studio.underlayOpacity}% guide`}</span>
            </div>

            <div className="canvas-footer">
              <div className="file-status">
                <span className="status-icon"><LockKeyhole size={14} /></span>
                <span>
                  <b>{photo ? fileName : t(lang, 'privacyTitle')}</b>
                  <small>{photo ? t(lang, 'loadedLocally') : t(lang, 'privacySub')}</small>
                </span>
              </div>
              <button className="primary-button" onClick={() => inputRef.current?.click()}>
                <ImagePlus size={16} />{photo ? t(lang, 'changeBtn') : t(lang, 'uploadBtn')}<ArrowRight size={15} />
              </button>
              <input ref={inputRef} className="visually-hidden" type="file" accept="image/*" onChange={e => { handleFile(e.target.files?.[0]); e.target.value = '' }} />
            </div>
          </div>

          <aside className="tools-panel">
            <div className="tools-title">
              <div><span className="step-label">{t(lang, 'stepTools')}</span><h2>{t(lang, 'toolsTitle')}</h2></div>
              <span className="count-tag">{studio.enabledLangs.length} langs</span>
            </div>

            <div className="tool-tabs" role="tablist" aria-label="Text portrait tools">
              <button className={tab === 'words' ? 'selected' : ''} onClick={() => setTab('words')} role="tab" aria-selected={tab === 'words'}><Languages size={14} />{t(lang, 'tabWords')}</button>
              <button className={tab === 'style' ? 'selected' : ''} onClick={() => setTab('style')} role="tab" aria-selected={tab === 'style'}><Sparkles size={14} />{t(lang, 'tabStyle')}</button>
              <button className={tab === 'photo' ? 'selected' : ''} onClick={() => setTab('photo')} role="tab" aria-selected={tab === 'photo'}><SlidersHorizontal size={14} />{t(lang, 'tabPhoto')}</button>
              <button className={tab === 'export' ? 'selected' : ''} onClick={() => setTab('export')} role="tab" aria-selected={tab === 'export'}><Download size={14} />{t(lang, 'tabExport')}</button>
            </div>

            {/* WORDS & MULTILINGUAL TAB */}
            {tab === 'words' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'yourPhrase')}</span></div>
                <div className="phrase-bar">
                  <input
                    type="text"
                    value={studio.phraseInput}
                    onChange={e => setStudio(prev => ({ ...prev, phraseInput: e.target.value }))}
                    placeholder="Type e.g. I love you, Forever, Birthday…"
                  />
                  <button className="primary-button compact-btn" onClick={handleAutoTranslate}>
                    <Wand2 size={13} /> {t(lang, 'autofill')}
                  </button>
                </div>
                <p className="feature-footnote">{matchNotice || t(lang, 'offlineNote')}</p>

                <div className="section-line"><span>{t(lang, 'quickPacks')}</span></div>
                <div className="chip-grid">
                  {PHRASE_PACKS.map(pack => (
                    <button
                      key={pack.id}
                      className={`mini-chip ${studio.phraseInput.toLowerCase() === pack.label.toLowerCase() ? 'chip-active' : ''}`}
                      onClick={() => applyPack(pack.id)}
                    >
                      {pack.label}
                    </button>
                  ))}
                </div>

                <div className="section-line"><span>{t(lang, 'activeLanguages')}</span><span className="count-tag">{studio.enabledLangs.length}/{MULTILINGUAL_SCRIPTS.length}</span></div>
                <div className="chip-grid">
                  <button className="mini-chip chip-accent" onClick={() => updateStudio(prev => ({ ...prev, enabledLangs: MULTILINGUAL_SCRIPTS.map(m => m.code) }))}>All 102</button>
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, enabledLangs: ['hi', 'ur', 'bn', 'pa', 'mr', 'gu', 'ta', 'te', 'kn', 'ml', 'or', 'as', 'sa', 'ne', 'mai', 'bho', 'kok', 'si', 'sd', 'en'] }))}>Indian 20</button>
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, enabledLangs: ['en', 'hi', 'ur', 'bn', 'pa', 'mr', 'gu', 'ta', 'te', 'kn', 'ml', 'or', 'as', 'sa', 'ar', 'fa', 'he', 'tr', 'fr', 'es', 'it', 'de', 'pt', 'nl', 'pl', 'sv', 'el', 'ru', 'uk', 'sw', 'id', 'vi', 'th', 'ja', 'ko', 'zh'] }))}>Global 36</button>
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, enabledLangs: MULTILINGUAL_SCRIPTS.filter(m => m.dir === 'rtl').map(m => m.code) }))}>RTL 8</button>
                </div>
                <input
                  type="text"
                  className="lang-search-input"
                  value={langQuery}
                  onChange={e => setLangQuery(e.target.value)}
                  placeholder="Search 102 languages (e.g. Tamil, Arabic, Japanese…)"
                />
                <div className="chip-grid lang-chip-scroll">
                  {MULTILINGUAL_SCRIPTS.filter(m => {
                    const q = langQuery.trim().toLowerCase()
                    if (!q) return true
                    return m.label.toLowerCase().includes(q) || m.native.toLowerCase().includes(q) || m.code.toLowerCase().includes(q)
                  }).map(m => {
                    const active = studio.enabledLangs.includes(m.code)
                    return (
                      <button
                        key={m.code}
                        className={`mini-chip ${active ? 'chip-active' : ''}`}
                        onClick={() => toggleLangCode(m.code)}
                        title={`${m.label} (${m.native})`}
                      >
                        {active && <Check size={11} />} {m.native}
                      </button>
                    )
                  })}
                </div>

                <div className="lang-editor-list">
                  {studio.enabledLangs.filter(code => {
                    const q = langQuery.trim().toLowerCase()
                    if (!q) return (studio.translations[code] ?? '').trim().length > 0
                    const meta = MULTILINGUAL_SCRIPTS.find(m => m.code === code)
                    return meta ? meta.label.toLowerCase().includes(q) || meta.native.toLowerCase().includes(q) || meta.code.toLowerCase().includes(q) : false
                  }).slice(0, langQuery.trim() ? 30 : 12).map(code => {
                    const meta = MULTILINGUAL_SCRIPTS.find(m => m.code === code)
                    if (!meta) return null
                    return (
                      <label key={code} className="lang-input-row">
                        <span>{meta.label} <small>({meta.native})</small></span>
                        <input
                          type="text"
                          dir={meta.dir}
                          style={{ fontFamily: meta.fontFamily }}
                          value={studio.translations[code] ?? ''}
                          placeholder={`Enter ${meta.label} text…`}
                          onChange={e => updateStudio(prev => ({ ...prev, translations: { ...prev.translations, [code]: e.target.value } }), false)}
                        />
                      </label>
                    )
                  })}
                  {!langQuery.trim() && studio.enabledLangs.length > 12 && (
                    <p className="feature-footnote">Showing first 12 active language editors — search above to edit any of the 102 languages.</p>
                  )}
                </div>

                <label className="field-label">{t(lang, 'customExtra')}
                  <textarea
                    rows={2}
                    value={studio.customLines}
                    placeholder="Add names, dates, or lines in any language (one per line)…"
                    onChange={e => updateStudio(prev => ({ ...prev, customLines: e.target.value }), false)}
                  />
                </label>
              </div>
            )}

            {/* STYLE & RECONSTRUCTION MODE TAB */}
            {tab === 'style' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'portraitMode')}</span></div>
                <div className="mode-grid">
                  {MODE_OPTIONS.map(m => (
                    <button
                      key={m.id}
                      className={`mode-card ${studio.mode === m.id ? 'mode-active' : ''}`}
                      onClick={() => updateStudio(prev => ({ ...prev, mode: m.id }))}
                    >
                      <b>{m.label}</b>
                      <small>{m.desc}</small>
                    </button>
                  ))}
                </div>

                <div className="section-line"><span>{t(lang, 'colorPalette')}</span></div>
                <div className="chip-grid">
                  {PALETTE_PRESETS.map(p => (
                    <button key={p.id} className={`mini-chip ${studio.paletteId === p.id ? 'chip-active' : ''}`} onClick={() => applyPalette(p.id)}>
                      <span className="dot-swatch" style={{ background: p.colorMode === 'photo' ? 'linear-gradient(135deg,#e07a5f,#81b29a,#f2cc8f)' : p.inkHex }} />
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="color-pick-row">
                  <label className="field-label">Ink mode
                    <select value={studio.colorMode} onChange={e => updateStudio(prev => ({ ...prev, colorMode: e.target.value as 'photo' | 'mono', paletteId: 'custom' }))}>
                      <option value="photo">Original photo colors</option>
                      <option value="mono">Single luxury ink</option>
                    </select>
                  </label>
                  {studio.colorMode === 'mono' && (
                    <label className="field-label">Ink colour
                      <input type="color" className="color-picker full-picker" value={studio.inkHex} onChange={e => updateStudio(prev => ({ ...prev, inkHex: e.target.value, paletteId: 'custom' }), false)} />
                    </label>
                  )}
                </div>

                <div className="section-line"><span>{t(lang, 'backgroundColor')}</span></div>
                <div className="color-row">
                  {BG_SWATCHES.map(hex => (
                    <button key={hex} className={`swatch ${studio.bgHex.toLowerCase() === hex ? 'swatch-active' : ''}`} style={{ background: hex }} onClick={() => updateStudio(prev => ({ ...prev, bgHex: hex, paletteId: 'custom' }))} aria-label={`Background ${hex}`} />
                  ))}
                  <input type="color" className="color-picker" value={studio.bgHex} onChange={e => updateStudio(prev => ({ ...prev, bgHex: e.target.value, paletteId: 'custom' }), false)} aria-label="Custom background colour" />
                </div>

                <div className="section-line"><span>{t(lang, 'mixMode')}</span></div>
                <div className="chip-grid">
                  {([['diverse', 'Smart diverse'], ['sequence', 'Order'], ['mixed', 'Shuffled'], ['bands', 'Language bands']] as [MixMode, string][]).map(([id, label]) => (
                    <button key={id} className={`mini-chip ${studio.mixMode === id ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, mixMode: id }))}>{label}</button>
                  ))}
                </div>

                <label className="range-control"><span>{t(lang, 'wordSize')}<small>{studio.fontSize}px</small></span><input type="range" min="3.5" max="20" step="0.5" value={studio.fontSize} onChange={e => updateStudio(prev => ({ ...prev, fontSize: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'lineDensity')}<small>{studio.lineDensity}%</small></span><input type="range" min="80" max="140" value={studio.lineDensity} onChange={e => updateStudio(prev => ({ ...prev, lineDensity: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'edgeBoost')}<small>{studio.edgeBoost}%</small></span><input type="range" min="0" max="100" value={studio.edgeBoost} onChange={e => updateStudio(prev => ({ ...prev, edgeBoost: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'flowAngle')}<small>{studio.flowAngle}°</small></span><input type="range" min="-20" max="20" value={studio.flowAngle} onChange={e => updateStudio(prev => ({ ...prev, flowAngle: Number(e.target.value) }), false)} /></label>

                <label className="checkbox-row">
                  <input type="checkbox" checked={studio.boldWeight} onChange={e => updateStudio(prev => ({ ...prev, boldWeight: e.target.checked }))} />
                  <span>{t(lang, 'boldText')}</span>
                </label>
                <label className="checkbox-row">
                  <input type="checkbox" checked={studio.showCaption} onChange={e => updateStudio(prev => ({ ...prev, showCaption: e.target.checked }))} />
                  <span>{t(lang, 'showCaption')}</span>
                </label>
                {studio.showCaption && (
                  <input type="text" className="plain-input" value={studio.captionText} onChange={e => updateStudio(prev => ({ ...prev, captionText: e.target.value }), false)} placeholder="Gallery title below portrait…" />
                )}
              </div>
            )}

            {/* PHOTO & CROP TAB */}
            {tab === 'photo' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'demoTitle')}</span></div>
                <div className="chip-grid">
                  {([['portrait', 'Studio Portrait'], ['couple', 'Couple Silhouette']] as [DemoPortrait, string][]).map(([id, label]) => (
                    <button key={id} className={`mini-chip ${!photo && studio.demoPortrait === id ? 'chip-active' : ''}`} onClick={() => { setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return null }); setFileName(''); updateStudio(prev => ({ ...prev, demoPortrait: id })) }}>
                      {label}
                    </button>
                  ))}
                </div>

                <div className="section-line"><span>{t(lang, 'photoAdjust')}</span></div>
                <label className="range-control"><span>{t(lang, 'brightness')}<small>{studio.brightness}%</small></span><input type="range" min="50" max="160" value={studio.brightness} onChange={e => updateStudio(prev => ({ ...prev, brightness: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'contrast')}<small>{studio.contrast}%</small></span><input type="range" min="50" max="200" value={studio.contrast} onChange={e => updateStudio(prev => ({ ...prev, contrast: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'gamma')}<small>{(studio.gamma / 100).toFixed(2)}</small></span><input type="range" min="50" max="180" value={studio.gamma} onChange={e => updateStudio(prev => ({ ...prev, gamma: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>{t(lang, 'zoom')}<small>{studio.zoom}%</small></span><input type="range" min="100" max="260" value={studio.zoom} onChange={e => updateStudio(prev => ({ ...prev, zoom: Number(e.target.value) }), false)} /></label>

                <div className="transform-row">
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))}><RotateCw size={12} /> 90°</button>
                  <button className={`mini-chip ${studio.flipX ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, flipX: !prev.flipX }))}><FlipHorizontal size={12} /> Flip H</button>
                  <button className={`mini-chip ${studio.invertTones ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, invertTones: !prev.invertTones }))}>{t(lang, 'invertTones')}</button>
                </div>

                <label className="range-control"><span>{t(lang, 'underlayLabel')}<small>{studio.underlayOpacity}%</small></span><input type="range" min="0" max="25" value={studio.underlayOpacity} onChange={e => updateStudio(prev => ({ ...prev, underlayOpacity: Number(e.target.value) }), false)} /></label>

                <label className="field-label">{t(lang, 'canvasRatio')}
                  <select value={studio.ratio} onChange={e => updateStudio(prev => ({ ...prev, ratio: e.target.value }))}>
                    {RATIOS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </label>
                {studio.ratio === 'custom' && (
                  <div className="custom-ratio-row">
                    <label className="field-label">Width ratio<input type="number" min={1} max={30} value={studio.customRatioW} onChange={e => updateStudio(prev => ({ ...prev, customRatioW: Math.max(1, Math.min(30, Number(e.target.value) || 1)) }), false)} /></label>
                    <label className="field-label">Height ratio<input type="number" min={1} max={30} value={studio.customRatioH} onChange={e => updateStudio(prev => ({ ...prev, customRatioH: Math.max(1, Math.min(30, Number(e.target.value) || 1)) }), false)} /></label>
                  </div>
                )}
              </div>
            )}

            {/* SAVE & EXPORT TAB */}
            {tab === 'export' && (
              <div className="tool-content control-content scroll-pane">
                <label className="field-label">{t(lang, 'resolution')}
                  <select value={exportWidth} onChange={e => setExportWidth(Number(e.target.value))}>
                    <option value={2000}>Sharp HD · 2000px wide (~5 MP)</option>
                    <option value={3200}>4K Print · 3200px wide (~13 MP)</option>
                    <option value={4800}>Ultra Poster · 4800px wide (~29 MP)</option>
                    <option value={6000}>Gallery Mega · 6000px wide (~45 MP)</option>
                  </select>
                </label>

                <div className="modal-actions">
                  <button className="primary-button full-btn" onClick={() => doExport('image/png')} disabled={exporting}><Download size={15} /> {t(lang, 'downloadPng')}</button>
                  <button className="secondary-button full-btn" onClick={doExportSvg} disabled={exporting}><FileCode2 size={15} /> {t(lang, 'downloadSvg')}</button>
                  <div className="split-btn-row">
                    <button className="secondary-button full-btn" onClick={() => doExport('image/jpeg')} disabled={exporting}>{t(lang, 'downloadJpg')}</button>
                    {webpOk && <button className="secondary-button full-btn" onClick={() => doExport('image/webp')} disabled={exporting}>WebP</button>}
                  </div>
                  <button className="secondary-button full-btn" onClick={doShare} disabled={exporting}><Share2 size={15} /> {t(lang, 'shareBtn')}</button>
                  <button className="secondary-button full-btn" onClick={doExportHtml} disabled={exporting}><FileCode2 size={15} /> {t(lang, 'htmlCard')}</button>
                </div>

                <div className="qr-section">
                  <div className="section-line"><span><QrCode size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />{t(lang, 'qrHeading')}</span></div>
                  <div className="qr-row">
                    {qrDataUrl && <img className="qr-img" src={qrDataUrl} alt="Design configuration QR code" width={88} height={88} />}
                    <div className="qr-meta">
                      <p>{t(lang, 'qrPrivacy')}</p>
                      <button className="mini-chip chip-accent" onClick={() => navigator.clipboard.writeText(presetUrl).then(() => showToast('Copied recipe link!')).catch(() => showToast('Copy failed.'))}><Copy size={11} /> {t(lang, 'copyLink')}</button>
                    </div>
                  </div>
                </div>

                <div className="section-line"><span>{t(lang, 'localProjects')}</span></div>
                <div className="project-box">
                  <input type="text" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Project name…" />
                  <label className="checkbox-row">
                    <input type="checkbox" checked={saveWithPhoto} onChange={e => setSaveWithPhoto(e.target.checked)} />
                    <span>{t(lang, 'includePhoto')}</span>
                  </label>
                  <div className="transform-row">
                    <button className="mini-chip chip-accent" onClick={handleSaveProject}><Save size={12} /> {t(lang, 'saveLocal')}</button>
                    <button className="mini-chip" onClick={() => exportProjectJson({ name: projectName, updatedAt: Date.now(), state: studio, version: 2 })}><Download size={12} /> JSON</button>
                    <button className="mini-chip" onClick={() => importProjectRef.current?.click()}><FolderOpen size={12} /> {t(lang, 'openFile')}</button>
                    <input ref={importProjectRef} type="file" accept=".json,application/json" className="visually-hidden" onChange={e => handleImportFile(e.target.files?.[0])} />
                  </div>
                  {savedProjects.length > 0 && (
                    <div className="saved-list">
                      {savedProjects.slice(0, 4).map(p => (
                        <div key={p.id} className="saved-item">
                          <button className="saved-open" onClick={() => handleLoadProject(p)}>
                            <b>{p.name}</b><small>{new Date(p.updatedAt).toLocaleDateString()}</small>
                          </button>
                          <button className="saved-del" onClick={async () => { await deleteLocalProject(p.id); setSavedProjects(await listLocalProjects()) }} aria-label={`Delete ${p.name}`}><Trash2 size={12} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        </section>

        <section className="promise-strip" id="about">
          <div className="promise-intro"><span className="step-label">A PROMISE, NOT A FEATURE</span><h2>Your memories<br /><em>stay yours.</em></h2></div>
          <div className="promise-item"><LockKeyhole size={19} /><b>100% pure text art</b><p>By default, zero pixels of the source photo remain — every face is sculpted from multilingual words.</p></div>
          <div className="promise-item"><CloudOff size={19} /><b>No accounts. No cloud.</b><p>No sign-ups, APIs, uploads, or subscriptions. Works offline after first load.</p></div>
          <div className="promise-item"><Heart size={19} /><b>Free. Always.</b><p>Open source (MIT), made by ANISH ENTERPRISES.</p></div>
        </section>
      </main>

      <footer>
        <a className="footer-brand" href="#"><Aperture size={16} /> TASVEER</a>
        <span>Har Tasveer Mein Ek Kahani.</span>
        <span>© 2026 ANISH ENTERPRISES</span>
      </footer>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
