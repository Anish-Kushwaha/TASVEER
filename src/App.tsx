import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlignCenter, AlignLeft, AlignRight, Aperture, ArrowDown, ArrowRight, ArrowUp,
  Check, CloudOff, Copy, Download, Eye, EyeOff, FileCode2, FlipHorizontal, FlipVertical,
  FolderOpen, Frame, Heart, ImagePlus, Languages, Layers3, LockKeyhole, Menu, Moon,
  Play, Plus, QrCode, Redo2, RotateCw, Save, Share2, SlidersHorizontal, Sparkles, Sun,
  Trash2, Type, Undo2, X,
} from 'lucide-react'
import { renderComposition } from './canvas/renderComposition'
import { t } from './i18n'
import {
  ANIMATION_OPTIONS, CATEGORIES, COLLAGE_OPTIONS, COLOR_PRESETS, DECORATION_OPTIONS,
  DEFAULT_STUDIO_STATE, EFFECT_OPTIONS, FONT_OPTIONS, FRAME_OPTIONS, RATIOS, TEMPLATES,
  createTextLayer, getCollageSlotCount,
  type ExportFormat, type Language, type LocalProjectRecord, type StudioState, type Tab,
  type TextAnimation, type TextLayer, type Theme,
} from './types'
import {
  downloadBlob, exportMemoryCardHtml, exportProjectJson, isWebpSupported,
  loadImageElement, renderToBlob, shareOrDownload,
} from './utils/export'
import { buildPresetShareUrl, decodeDesignConfig, renderPresetQrDataUrl } from './utils/presetQr'
import { deleteLocalProject, listLocalProjects, saveLocalProject } from './utils/storage'

const MAX_HISTORY = 40
const EMPTY_SLOTS = [null, null, null, null] as (string | null)[]
const EMPTY_ELS = [null, null, null, null] as (HTMLImageElement | null)[]
const EMPTY_NAMES = ['', '', '', '']

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('tasveer-theme')
    return saved === 'dark' ? 'dark' : 'light'
  })
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('tasveer-lang')
    return saved === 'hi' ? 'hi' : 'en'
  })
  const [tab, setTab] = useState<Tab>('templates')
  const [category, setCategory] = useState('All')
  const [menuOpen, setMenuOpen] = useState(false)
  const [studio, setStudio] = useState<StudioState>(DEFAULT_STUDIO_STATE)
  const [past, setPast] = useState<StudioState[]>([])
  const [future, setFuture] = useState<StudioState[]>([])

  const [photos, setPhotos] = useState<(string | null)[]>(EMPTY_SLOTS)
  const [photoEls, setPhotoEls] = useState<(HTMLImageElement | null)[]>(EMPTY_ELS)
  const [fileNames, setFileNames] = useState<string[]>(EMPTY_NAMES)
  const [activeSlot, setActiveSlot] = useState(0)
  const [dragOver, setDragOver] = useState(false)

  const [selectedTextId, setSelectedTextId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/jpeg')
  const [exportWidth, setExportWidth] = useState(1800)
  const [exportQuality, setExportQuality] = useState(92)
  const [exporting, setExporting] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [presetUrl, setPresetUrl] = useState('')
  const [animProgress, setAnimProgress] = useState(1)
  const [playingAnim, setPlayingAnim] = useState(false)

  const [savedProjects, setSavedProjects] = useState<LocalProjectRecord[]>([])
  const [projectName, setProjectName] = useState('Untitled moment')
  const [saveWithPhoto, setSaveWithPhoto] = useState(false)

  const webpOk = useMemo(() => isWebpSupported(), [])
  const inputRef = useRef<HTMLInputElement>(null)
  const importProjectRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const photosRef = useRef<(string | null)[]>(EMPTY_SLOTS)
  const slotTargetRef = useRef(0)
  const animRafRef = useRef<number | null>(null)
  const dragStateRef = useRef<{
    mode: 'photo' | 'text'
    layerId?: string
    startX: number
    startY: number
    origX: number
    origY: number
    snapshot: StudioState
  } | null>(null)

  const primaryPhoto = photos[0]
  const primaryFileName = fileNames[0]
  const slotCount = getCollageSlotCount(studio.collageLayout)
  const hasAnyAnimation = studio.textLayers.some(l => l.visible && l.animation !== 'none' && l.text.trim())

  useEffect(() => { photosRef.current = photos }, [photos])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(prev => (prev === msg ? null : prev)), 2600)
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

  // Theme & Language sync
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('tasveer-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('tasveer-lang', lang)
  }, [lang])

  // Load saved local projects list
  useEffect(() => {
    listLocalProjects().then(setSavedProjects).catch(() => {})
  }, [])

  // Apply shared design preset from URL hash (strictly non-sensitive visual settings)
  useEffect(() => {
    if (!window.location.hash.includes('preset=')) return
    const decoded = decodeDesignConfig(window.location.hash)
    if (decoded) {
      setStudio(prev => ({ ...prev, ...decoded }))
      showToast('Applied shared design recipe.')
    }
  }, [showToast])

  // Decode photo slots into HTMLImageElements
  useEffect(() => {
    let cancelled = false
    Promise.all(photos.map(src => loadImageElement(src).catch(() => null))).then(els => {
      if (!cancelled) setPhotoEls(els)
    })
    return () => { cancelled = true }
  }, [photos])

  // Revoke blob URLs on unmount
  useEffect(() => () => {
    photosRef.current.forEach(src => { if (src && src.startsWith('blob:')) URL.revokeObjectURL(src) })
    if (animRafRef.current) cancelAnimationFrame(animRafRef.current)
  }, [])

  // Render live WYSIWYG canvas preview
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderComposition(canvas, studio, photoEls, 920, animProgress)
  }, [studio, photoEls, animProgress])

  // Generate local QR code whenever export modal opens
  useEffect(() => {
    if (!exportOpen) return
    const url = buildPresetShareUrl(studio)
    setPresetUrl(url)
    let cancelled = false
    renderPresetQrDataUrl(url)
      .then(dataUrl => { if (!cancelled) setQrDataUrl(dataUrl) })
      .catch(() => { if (!cancelled) setQrDataUrl(null) })
    return () => { cancelled = true }
  }, [exportOpen, studio])

  // Keyboard shortcuts for undo/redo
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

  const visibleTemplates = TEMPLATES.filter(item => category === 'All' || item.category === category)
  const selectedText = studio.textLayers.find(l => l.id === selectedTextId) ?? null

  function triggerSlotPicker(slotIdx: number) {
    slotTargetRef.current = slotIdx
    setActiveSlot(slotIdx)
    inputRef.current?.click()
  }

  function handleFile(file?: File, slotIdx = slotTargetRef.current) {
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
    setPhotos(previous => {
      const next = [...previous]
      const old = next[slotIdx]
      if (old && old.startsWith('blob:')) URL.revokeObjectURL(old)
      next[slotIdx] = url
      return next
    })
    setFileNames(previous => {
      const next = [...previous]
      next[slotIdx] = file.name
      return next
    })
    showToast(`Photo added to slot ${slotIdx + 1} locally.`)
  }

  function applyTemplate(name: string) {
    const tpl = TEMPLATES.find(item => item.name === name)
    if (!tpl) return
    updateStudio(prev => ({
      ...prev,
      selectedTemplate: tpl.name,
      frameStyle: tpl.frameStyle,
      frameVisible: true,
      decoration: tpl.decoration ?? 'none',
      decorationVisible: (tpl.decoration ?? 'none') !== 'none',
      collageLayout: tpl.collageLayout ?? prev.collageLayout,
      effect: tpl.effect,
      effectIntensity: tpl.effectIntensity,
    }))
  }

  function resetAdjustments() {
    updateStudio(prev => ({
      ...prev,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      warmth: 0,
      grain: 0,
      vignette: 0,
      effect: 'none',
      effectIntensity: 0,
      zoom: 100,
      rotation: 0,
      flipX: false,
      flipY: false,
      panX: 0,
      panY: 0,
      fitMode: 'cover',
    }))
  }

  function resetAll() {
    photos.forEach(src => { if (src && src.startsWith('blob:')) URL.revokeObjectURL(src) })
    setPhotos(EMPTY_SLOTS)
    setFileNames(EMPTY_NAMES)
    setSelectedTextId(null)
    updateStudio(() => DEFAULT_STUDIO_STATE)
    showToast('Canvas reset.')
  }

  function playTextAnimation() {
    if (animRafRef.current) cancelAnimationFrame(animRafRef.current)
    setPlayingAnim(true)
    const start = performance.now()
    const duration = 1150
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setAnimProgress(p)
      if (p < 1) {
        animRafRef.current = requestAnimationFrame(step)
      } else {
        setPlayingAnim(false)
        animRafRef.current = null
      }
    }
    setAnimProgress(0)
    animRafRef.current = requestAnimationFrame(step)
  }

  // Text layer actions
  function addTextPreset(preset: 'title' | 'subtitle' | 'date' | 'signature') {
    const layer =
      preset === 'title'
        ? createTextLayer({ text: 'A quiet moment', fontId: 'editorial', size: 68, italic: true, x: 50, y: 20 })
        : preset === 'subtitle'
          ? createTextLayer({ text: 'Made of little things', fontId: 'modern', size: 32, weight: 400, italic: false, letterSpacing: 3, uppercase: true, x: 50, y: 84 })
          : preset === 'date'
            ? createTextLayer({ text: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), fontId: 'typewriter', size: 28, italic: false, letterSpacing: 2, x: 50, y: 90 })
            : createTextLayer({ text: '— yours always', fontId: 'script', size: 52, italic: false, x: 50, y: 78 })
    updateStudio(prev => ({ ...prev, textLayers: [...prev.textLayers, layer] }))
    setSelectedTextId(layer.id)
    setTab('text')
  }

  function patchTextLayer(id: string, patch: Partial<TextLayer>, recordHistory = true) {
    updateStudio(prev => ({
      ...prev,
      textLayers: prev.textLayers.map(l => (l.id === id ? { ...l, ...patch } : l)),
    }), recordHistory)
  }

  function duplicateTextLayer(id: string) {
    const orig = studio.textLayers.find(l => l.id === id)
    if (!orig) return
    const copy: TextLayer = {
      ...orig,
      id: `txt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(95, orig.x + 3),
      y: Math.min(95, orig.y + 4),
    }
    updateStudio(prev => ({ ...prev, textLayers: [...prev.textLayers, copy] }))
    setSelectedTextId(copy.id)
  }

  function deleteTextLayer(id: string) {
    updateStudio(prev => ({ ...prev, textLayers: prev.textLayers.filter(l => l.id !== id) }))
    setSelectedTextId(prev => (prev === id ? null : prev))
  }

  function moveTextLayer(id: string, dir: -1 | 1) {
    updateStudio(prev => {
      const idx = prev.textLayers.findIndex(l => l.id === id)
      const nextIdx = idx + dir
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.textLayers.length) return prev
      const arr = [...prev.textLayers]
      const [item] = arr.splice(idx, 1)
      arr.splice(nextIdx, 0, item)
      return { ...prev, textLayers: arr }
    })
  }

  // Pointer drag-to-reposition on canvas
  function onCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * 100
    const py = ((e.clientY - rect.top) / rect.height) * 100

    let hitLayer: TextLayer | undefined
    for (let i = studio.textLayers.length - 1; i >= 0; i--) {
      const l = studio.textLayers[i]
      if (!l.visible) continue
      if (Math.abs(px - l.x) < 26 && Math.abs(py - l.y) < 9) {
        hitLayer = l
        break
      }
    }

    canvas.setPointerCapture(e.pointerId)
    if (hitLayer) {
      setSelectedTextId(hitLayer.id)
      setTab('text')
      dragStateRef.current = {
        mode: 'text',
        layerId: hitLayer.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: hitLayer.x,
        origY: hitLayer.y,
        snapshot: studio,
      }
    } else if (primaryPhoto && studio.photoVisible) {
      dragStateRef.current = {
        mode: 'photo',
        startX: e.clientX,
        startY: e.clientY,
        origX: studio.panX,
        origY: studio.panY,
        snapshot: studio,
      }
    }
  }

  function onCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragStateRef.current
    const canvas = canvasRef.current
    if (!drag || !canvas) return
    const rect = canvas.getBoundingClientRect()
    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100

    if (drag.mode === 'text' && drag.layerId) {
      const nx = Math.max(4, Math.min(96, drag.origX + dxPct))
      const ny = Math.max(4, Math.min(96, drag.origY + dyPct))
      setStudio(prev => ({
        ...prev,
        textLayers: prev.textLayers.map(l => (l.id === drag.layerId ? { ...l, x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 } : l)),
      }))
    } else if (drag.mode === 'photo') {
      const nx = Math.max(-80, Math.min(80, drag.origX + dxPct))
      const ny = Math.max(-80, Math.min(80, drag.origY + dyPct))
      setStudio(prev => ({ ...prev, panX: Math.round(nx * 10) / 10, panY: Math.round(ny * 10) / 10 }))
    }
  }

  function onCanvasPointerUp() {
    const drag = dragStateRef.current
    if (!drag) return
    setPast(p => [...p.slice(-(MAX_HISTORY - 1)), drag.snapshot])
    setFuture([])
    dragStateRef.current = null
  }

  // Exports
  async function handleExportDownload() {
    setExporting(true)
    try {
      const { blob, filename } = await renderToBlob(studio, photos, exportFormat, exportWidth, exportQuality / 100)
      downloadBlob(blob, filename)
      showToast(`Exported ${filename} (EXIF stripped).`)
    } catch {
      showToast('Export failed. Try another format or smaller size.')
    } finally {
      setExporting(false)
    }
  }

  async function handleExportShare() {
    setExporting(true)
    try {
      const { blob, filename } = await renderToBlob(studio, photos, exportFormat, exportWidth, exportQuality / 100)
      const outcome = await shareOrDownload(blob, filename)
      showToast(outcome === 'shared' ? 'Opened share sheet.' : `Downloaded ${filename}.`)
    } catch {
      showToast('Could not share image.')
    } finally {
      setExporting(false)
    }
  }

  async function handleExportHtml() {
    setExporting(true)
    try {
      await exportMemoryCardHtml(studio, photos, projectName || 'A TASVEER Moment')
      showToast('Downloaded offline HTML memory card.')
    } catch {
      showToast('Could not create HTML memory card.')
    } finally {
      setExporting(false)
    }
  }

  async function handleCopyPresetUrl() {
    try {
      await navigator.clipboard.writeText(presetUrl)
      showToast('Copied design preset link.')
    } catch {
      showToast('Copy failed — select the link manually.')
    }
  }

  // Local project persistence (opt-in IndexedDB + JSON)
  async function photoToDataUrl(): Promise<string | null> {
    if (!primaryPhoto || !saveWithPhoto) return null
    const resp = await fetch(primaryPhoto)
    const blob = await resp.blob()
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Failed to read photo'))
      reader.readAsDataURL(blob)
    })
  }

  async function handleSaveProject() {
    try {
      const photoDataUrl = await photoToDataUrl()
      const record: LocalProjectRecord = {
        id: `proj_${Date.now().toString(36)}`,
        name: projectName.trim() || 'Untitled moment',
        updatedAt: Date.now(),
        state: studio,
        photoDataUrl,
        fileName: saveWithPhoto ? primaryFileName : '',
        version: 1,
      }
      await saveLocalProject(record)
      setSavedProjects(await listLocalProjects())
      showToast('Saved locally on this device.')
    } catch {
      showToast('Could not save project locally.')
    }
  }

  function handleLoadProject(record: LocalProjectRecord) {
    setStudio({ ...DEFAULT_STUDIO_STATE, ...record.state })
    setProjectName(record.name)
    if (record.photoDataUrl) {
      setPhotos(prev => {
        const next = [...prev]
        if (next[0] && next[0].startsWith('blob:')) URL.revokeObjectURL(next[0])
        next[0] = record.photoDataUrl ?? null
        return next
      })
      setFileNames(prev => {
        const next = [...prev]
        next[0] = record.fileName || 'Saved photo'
        return next
      })
    }
    setSelectedTextId(record.state.textLayers?.[0]?.id ?? null)
    showToast(`Opened "${record.name}".`)
  }

  async function handleDeleteProject(id: string) {
    await deleteLocalProject(id)
    setSavedProjects(await listLocalProjects())
    showToast('Deleted local project.')
  }

  function handleImportProjectFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as LocalProjectRecord
        if (!parsed?.state || !Array.isArray(parsed.state.textLayers)) throw new Error('Invalid file')
        handleLoadProject(parsed)
      } catch {
        showToast('Invalid TASVEER project file.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="TASVEER home">
          <span className="brand-mark"><Aperture size={21} strokeWidth={1.8} /></span>
          <span className="brand-name">tasveer<span className="brand-dot">.</span><small>{t(lang, 'brandSub')}</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#studio">{t(lang, 'navStudio')}</a>
          <a href="#templates" onClick={() => setTab('templates')}>{t(lang, 'navTemplates')}</a>
          <a href="#about">{t(lang, 'navPromise')}</a>
        </nav>
        <div className="top-actions">
          <span className="free-pill"><span /> {t(lang, 'alwaysFree')}</span>
          <button
            className="lang-button"
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            aria-label="Switch language between English and Hindi"
            title="Switch language (EN / हिन्दी)"
          >
            <Languages size={14} /> {lang === 'en' ? 'हि' : 'EN'}
          </button>
          <button className="icon-button theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle colour theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu size={19} /></button>
          <button className="avatar-button" aria-label="About TASVEER">T</button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav">
          <a href="#studio" onClick={() => setMenuOpen(false)}>{t(lang, 'navStudio')}</a>
          <a href="#templates" onClick={() => { setTab('templates'); setMenuOpen(false) }}>{t(lang, 'navTemplates')}</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>{t(lang, 'navPromise')}</a>
        </div>
      )}

      <main>
        <section className="welcome-row" id="studio">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {t(lang, 'eyebrow')}</div>
            <h1>{t(lang, 'heroStart')} <em>{t(lang, 'heroEm')}</em></h1>
            <p className="welcome-copy">{t(lang, 'heroCopy')}</p>
          </div>
          <div className="welcome-note"><Heart size={15} /> {t(lang, 'heroNote')}</div>
        </section>

        <section className="studio-layout" aria-label="Photo creation studio">
          <div className="editor-panel">
            <div className="panel-heading">
              <div><span className="step-label">{t(lang, 'stepCanvas')}</span><h2>{t(lang, 'canvasTitle')}</h2></div>
              <div className="canvas-actions">
                {hasAnyAnimation && (
                  <button className="icon-button small" onClick={playTextAnimation} disabled={playingAnim} aria-label={t(lang, 'playAnim')} title={t(lang, 'playAnim')}>
                    <Play size={13} />
                  </button>
                )}
                <button className="icon-button small" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={14} /></button>
                <button className="icon-button small" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={14} /></button>
                <button className="subtle-button" onClick={resetAll} disabled={!photos.some(Boolean) && studio.textLayers.length === 0 && !past.length}><RotateCw size={14} /> {t(lang, 'reset')}</button>
              </div>
            </div>

            <div
              className={`canvas-stage ${dragOver ? 'stage-dragover' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0], activeSlot) }}
            >
              <canvas
                ref={canvasRef}
                className="live-canvas"
                aria-label="TASVEER composition preview. Drag text layers or your photo to reposition."
                onPointerDown={onCanvasPointerDown}
                onPointerMove={onCanvasPointerMove}
                onPointerUp={onCanvasPointerUp}
                onPointerCancel={onCanvasPointerUp}
              />
              <div className="canvas-hint">
                <Sparkles size={13} />
                {primaryPhoto ? t(lang, 'canvasHintPhoto') : t(lang, 'canvasHintEmpty')}
              </div>
            </div>

            <div className="canvas-footer">
              <div className="file-status">
                <span className="status-icon"><LockKeyhole size={14} /></span>
                <span>
                  <b>{primaryPhoto ? primaryFileName : t(lang, 'privacyTitle')}</b>
                  <small>{primaryPhoto ? t(lang, 'loadedLocally') : t(lang, 'privacySub')}</small>
                </span>
              </div>
              <button className="primary-button" onClick={() => triggerSlotPicker(0)}>
                <ImagePlus size={16} />{primaryPhoto ? t(lang, 'changePhoto') : t(lang, 'addPhoto')}<ArrowRight size={15} />
              </button>
              <input ref={inputRef} className="visually-hidden" type="file" accept="image/*" onChange={e => { handleFile(e.target.files?.[0], slotTargetRef.current); e.target.value = '' }} />
            </div>
          </div>

          <aside className="tools-panel">
            <div className="tools-title">
              <div><span className="step-label">{t(lang, 'stepTools')}</span><h2>{t(lang, 'toolsTitle')}</h2></div>
              <button className="icon-button small" aria-label="Rotate photo" title="Rotate photo 90 degrees" onClick={() => updateStudio(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))} disabled={!primaryPhoto}>
                <RotateCw size={16} />
              </button>
            </div>

            <div className="tool-tabs" role="tablist" aria-label="Creative tools">
              <button className={tab === 'templates' ? 'selected' : ''} onClick={() => setTab('templates')} role="tab" aria-selected={tab === 'templates'}><Frame size={15} />{t(lang, 'tabLooks')}</button>
              <button className={tab === 'adjust' ? 'selected' : ''} onClick={() => setTab('adjust')} role="tab" aria-selected={tab === 'adjust'}><SlidersHorizontal size={15} />{t(lang, 'tabAdjust')}</button>
              <button className={tab === 'text' ? 'selected' : ''} onClick={() => setTab('text')} role="tab" aria-selected={tab === 'text'}><Type size={15} />{t(lang, 'tabText')}</button>
              <button className={tab === 'layers' ? 'selected' : ''} onClick={() => setTab('layers')} role="tab" aria-selected={tab === 'layers'}><Layers3 size={15} />{t(lang, 'tabLayers')}</button>
            </div>

            {/* LOOKS, FRAMES, COLLAGE & DECORATIONS TAB */}
            {tab === 'templates' && (
              <div className="tool-content scroll-pane" id="templates">
                <div className="section-line"><span>{t(lang, 'chooseFeeling')}</span><button className="text-link" onClick={() => setCategory('All')}>{t(lang, 'showAll')} <ArrowRight size={12} /></button></div>
                <div className="category-row">
                  {CATEGORIES.map(c => (
                    <button key={c} className={category === c ? 'category-active' : ''} onClick={() => setCategory(c)}>{c}</button>
                  ))}
                </div>
                <div className="template-grid">
                  {visibleTemplates.map(tpl => (
                    <button key={tpl.name} className={`template-card ${studio.selectedTemplate === tpl.name ? 'template-selected' : ''}`} onClick={() => applyTemplate(tpl.name)}>
                      <span className={`template-thumb thumb-${tpl.tone}`}>
                        <span className="thumb-inner"><i /><b>{tpl.thumbLabel}</b><small>{tpl.note}</small></span>
                        {studio.selectedTemplate === tpl.name && <i className="chosen-check"><Check size={12} /></i>}
                      </span>
                      <span className="template-name">{tpl.name}</span>
                      <span className="template-type">{tpl.category}</span>
                    </button>
                  ))}
                </div>

                <div className="section-line" style={{ marginTop: 16 }}><span>{t(lang, 'frameStyle')}</span></div>
                <div className="chip-grid">
                  {FRAME_OPTIONS.map(f => (
                    <button
                      key={f.id}
                      className={`mini-chip ${studio.frameStyle === f.id ? 'chip-active' : ''}`}
                      onClick={() => updateStudio(prev => ({ ...prev, frameStyle: f.id, frameVisible: f.id !== 'none' }))}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="section-line" style={{ marginTop: 16 }}><span>{t(lang, 'layoutLabel')}</span></div>
                <div className="chip-grid">
                  {COLLAGE_OPTIONS.map(opt => (
                    <button
                      key={opt.id}
                      className={`mini-chip ${studio.collageLayout === opt.id ? 'chip-active' : ''}`}
                      onClick={() => updateStudio(prev => ({ ...prev, collageLayout: opt.id }))}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {slotCount > 1 && (
                  <div className="chip-grid">
                    {Array.from({ length: slotCount }, (_, idx) => (
                      <button key={idx} className={`mini-chip ${photos[idx] ? 'chip-accent' : ''}`} onClick={() => triggerSlotPicker(idx)}>
                        <ImagePlus size={11} /> {t(lang, 'slotLabel')} {idx + 1}{photos[idx] ? ' ✓' : ''}
                      </button>
                    ))}
                  </div>
                )}

                <div className="section-line" style={{ marginTop: 16 }}><span>{t(lang, 'decorationLabel')}</span></div>
                <div className="chip-grid">
                  {DECORATION_OPTIONS.map(d => (
                    <button
                      key={d.id}
                      className={`mini-chip ${studio.decoration === d.id ? 'chip-active' : ''}`}
                      onClick={() => updateStudio(prev => ({ ...prev, decoration: d.id, decorationVisible: d.id !== 'none' }))}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ADJUST & EFFECTS TAB */}
            {tab === 'adjust' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'artisticEffect')}</span><button className="text-link" onClick={resetAdjustments}>{t(lang, 'resetAll')}</button></div>
                <div className="chip-grid">
                  {EFFECT_OPTIONS.map(ef => (
                    <button
                      key={ef.id}
                      className={`mini-chip ${studio.effect === ef.id ? 'chip-active' : ''}`}
                      onClick={() => updateStudio(prev => ({ ...prev, effect: ef.id, effectIntensity: ef.id === 'none' ? 0 : Math.max(prev.effectIntensity, 55) }))}
                    >
                      {ef.label}
                    </button>
                  ))}
                </div>
                {studio.effect !== 'none' && (
                  <label className="range-control"><span>Effect intensity<small>{studio.effectIntensity}%</small></span><input type="range" min="0" max="100" value={studio.effectIntensity} onChange={e => updateStudio(prev => ({ ...prev, effectIntensity: Number(e.target.value) }), false)} /></label>
                )}

                <label className="range-control"><span>Brightness<small>{studio.brightness}%</small></span><input type="range" min="50" max="150" value={studio.brightness} onChange={e => updateStudio(prev => ({ ...prev, brightness: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>Contrast<small>{studio.contrast}%</small></span><input type="range" min="50" max="150" value={studio.contrast} onChange={e => updateStudio(prev => ({ ...prev, contrast: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>Saturation<small>{studio.saturation}%</small></span><input type="range" min="0" max="200" value={studio.saturation} onChange={e => updateStudio(prev => ({ ...prev, saturation: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>Warmth<small>{studio.warmth > 0 ? '+' : ''}{studio.warmth}</small></span><input type="range" min="-50" max="50" value={studio.warmth} onChange={e => updateStudio(prev => ({ ...prev, warmth: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>Film grain<small>{studio.grain}%</small></span><input type="range" min="0" max="100" value={studio.grain} onChange={e => updateStudio(prev => ({ ...prev, grain: Number(e.target.value) }), false)} /></label>
                <label className="range-control"><span>Vignette<small>{studio.vignette}%</small></span><input type="range" min="0" max="100" value={studio.vignette} onChange={e => updateStudio(prev => ({ ...prev, vignette: Number(e.target.value) }), false)} /></label>

                <div className="section-line"><span>{t(lang, 'transformCrop')}</span></div>
                <label className="range-control"><span>Zoom<small>{studio.zoom}%</small></span><input type="range" min="100" max="220" value={studio.zoom} onChange={e => updateStudio(prev => ({ ...prev, zoom: Number(e.target.value) }), false)} disabled={!primaryPhoto} /></label>
                <div className="transform-row">
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))} disabled={!primaryPhoto}><RotateCw size={12} /> 90°</button>
                  <button className={`mini-chip ${studio.flipX ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, flipX: !prev.flipX }))} disabled={!primaryPhoto}><FlipHorizontal size={12} /> Flip H</button>
                  <button className={`mini-chip ${studio.flipY ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, flipY: !prev.flipY }))} disabled={!primaryPhoto}><FlipVertical size={12} /> Flip V</button>
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, fitMode: prev.fitMode === 'cover' ? 'contain' : 'cover', panX: 0, panY: 0 }))} disabled={!primaryPhoto}>{studio.fitMode === 'cover' ? 'Fill' : 'Fit'}</button>
                </div>
                <label className="field-label">{t(lang, 'canvasRatio')}
                  <select value={studio.ratio} onChange={e => updateStudio(prev => ({ ...prev, ratio: e.target.value }))}>
                    {RATIOS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </label>
                {studio.ratio === 'custom' && (
                  <div className="custom-ratio-row">
                    <label className="field-label">{t(lang, 'customWidth')}
                      <input type="number" min={1} max={30} value={studio.customRatioW} onChange={e => updateStudio(prev => ({ ...prev, customRatioW: Math.max(1, Math.min(30, Number(e.target.value) || 1)) }), false)} />
                    </label>
                    <label className="field-label">{t(lang, 'customHeight')}
                      <input type="number" min={1} max={30} value={studio.customRatioH} onChange={e => updateStudio(prev => ({ ...prev, customRatioH: Math.max(1, Math.min(30, Number(e.target.value) || 1)) }), false)} />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* TYPOGRAPHY STUDIO TAB */}
            {tab === 'text' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'typographyStudio')}</span><span className="count-tag">{studio.textLayers.length} layer{studio.textLayers.length === 1 ? '' : 's'}</span></div>
                <div className="preset-row">
                  <button className="mini-chip chip-accent" onClick={() => addTextPreset('title')}><Plus size={12} /> Title</button>
                  <button className="mini-chip" onClick={() => addTextPreset('subtitle')}><Plus size={12} /> Subtitle</button>
                  <button className="mini-chip" onClick={() => addTextPreset('date')}><Plus size={12} /> Date</button>
                  <button className="mini-chip" onClick={() => addTextPreset('signature')}><Plus size={12} /> Sign</button>
                </div>

                {studio.textLayers.length > 0 && (
                  <div className="layer-pill-bar">
                    {studio.textLayers.map((l, idx) => (
                      <button
                        key={l.id}
                        className={`layer-pill ${selectedText?.id === l.id ? 'layer-pill-active' : ''}`}
                        onClick={() => setSelectedTextId(l.id)}
                      >
                        {l.text.trim().slice(0, 14) || `Text ${idx + 1}`}
                      </button>
                    ))}
                  </div>
                )}

                {selectedText ? (
                  <div className="text-inspector">
                    <div className="text-toolbar">
                      <button className="mini-chip" onClick={() => duplicateTextLayer(selectedText.id)} title="Duplicate text"><Copy size={12} /> Duplicate</button>
                      <button className="mini-chip danger-chip" onClick={() => deleteTextLayer(selectedText.id)} title="Delete text"><Trash2 size={12} /> Delete</button>
                    </div>
                    <label className="field-label">{t(lang, 'yourMessage')}
                      <textarea rows={2} value={selectedText.text} placeholder="Write something meaningful…" onChange={e => patchTextLayer(selectedText.id, { text: e.target.value }, false)} />
                    </label>
                    <label className="field-label">{t(lang, 'typeface')}
                      <select value={selectedText.fontId} onChange={e => patchTextLayer(selectedText.id, { fontId: e.target.value })}>
                        {FONT_OPTIONS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </select>
                    </label>

                    <div className="transform-row">
                      <button className={`mini-chip ${selectedText.weight === 700 ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { weight: selectedText.weight === 700 ? 400 : 700 })}><b>B</b></button>
                      <button className={`mini-chip ${selectedText.italic ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { italic: !selectedText.italic })}><i>I</i></button>
                      <button className={`mini-chip ${selectedText.uppercase ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { uppercase: !selectedText.uppercase })}>AA</button>
                      <button className={`mini-chip ${selectedText.align === 'left' ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { align: 'left' })} aria-label="Align left"><AlignLeft size={12} /></button>
                      <button className={`mini-chip ${selectedText.align === 'center' ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { align: 'center' })} aria-label="Align center"><AlignCenter size={12} /></button>
                      <button className={`mini-chip ${selectedText.align === 'right' ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { align: 'right' })} aria-label="Align right"><AlignRight size={12} /></button>
                    </div>

                    <div className="color-row">
                      {COLOR_PRESETS.map(c => (
                        <button key={c} className={`swatch ${selectedText.color.toLowerCase() === c ? 'swatch-active' : ''}`} style={{ background: c }} onClick={() => patchTextLayer(selectedText.id, { color: c })} aria-label={`Color ${c}`} />
                      ))}
                      <input type="color" className="color-picker" value={selectedText.color} onChange={e => patchTextLayer(selectedText.id, { color: e.target.value }, false)} aria-label="Custom text color" />
                    </div>

                    <label className="range-control"><span>Size<small>{selectedText.size}px</small></span><input type="range" min="16" max="140" value={selectedText.size} onChange={e => patchTextLayer(selectedText.id, { size: Number(e.target.value) }, false)} /></label>
                    <label className="range-control"><span>Letter spacing<small>{selectedText.letterSpacing}px</small></span><input type="range" min="-2" max="18" step="0.5" value={selectedText.letterSpacing} onChange={e => patchTextLayer(selectedText.id, { letterSpacing: Number(e.target.value) }, false)} /></label>
                    <label className="range-control"><span>Opacity<small>{selectedText.opacity}%</small></span><input type="range" min="10" max="100" value={selectedText.opacity} onChange={e => patchTextLayer(selectedText.id, { opacity: Number(e.target.value) }, false)} /></label>
                    <label className="range-control"><span>Rotation<small>{selectedText.rotation}°</small></span><input type="range" min="-180" max="180" value={selectedText.rotation} onChange={e => patchTextLayer(selectedText.id, { rotation: Number(e.target.value) }, false)} /></label>
                    <label className="range-control"><span>Curve arc<small>{selectedText.curve === 0 ? 'Straight' : selectedText.curve}</small></span><input type="range" min="-100" max="100" value={selectedText.curve} onChange={e => patchTextLayer(selectedText.id, { curve: Number(e.target.value) }, false)} /></label>

                    <label className="field-label">{t(lang, 'animation')}
                      <select value={selectedText.animation} onChange={e => patchTextLayer(selectedText.id, { animation: e.target.value as TextAnimation })}>
                        {ANIMATION_OPTIONS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
                      </select>
                    </label>

                    <div className="toggle-row">
                      <button className={`mini-chip ${selectedText.shadow ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { shadow: !selectedText.shadow })}>Shadow</button>
                      <button className={`mini-chip ${selectedText.outline ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { outline: !selectedText.outline })}>Outline</button>
                      {selectedText.outline && <input type="color" className="color-picker small-picker" value={selectedText.outlineColor} onChange={e => patchTextLayer(selectedText.id, { outlineColor: e.target.value }, false)} aria-label="Outline color" />}
                      <button className={`mini-chip ${selectedText.bgEnabled && Math.abs(selectedText.curve) <= 3 ? 'chip-active' : ''}`} disabled={Math.abs(selectedText.curve) > 3} title={Math.abs(selectedText.curve) > 3 ? 'Strip is available for straight text' : 'Add background strip behind text'} onClick={() => patchTextLayer(selectedText.id, { bgEnabled: !selectedText.bgEnabled })}>Strip</button>
                      {selectedText.bgEnabled && Math.abs(selectedText.curve) <= 3 && <input type="color" className="color-picker small-picker" value={selectedText.bgColor} onChange={e => patchTextLayer(selectedText.id, { bgColor: e.target.value }, false)} aria-label="Strip background color" />}
                    </div>
                  </div>
                ) : (
                  <p className="feature-footnote">{t(lang, 'textEmptyHint')}</p>
                )}
              </div>
            )}

            {/* LAYERS & LOCAL PROJECTS TAB */}
            {tab === 'layers' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>{t(lang, 'compositionLayers')}</span><span className="count-tag">{studio.textLayers.length + (studio.decoration !== 'none' ? 3 : 2)}</span></div>
                <div className="layers-list">
                  {[...studio.textLayers].reverse().map((l, revIdx) => {
                    const realIdx = studio.textLayers.length - 1 - revIdx
                    return (
                      <div key={l.id} className={`layer-row ${selectedTextId === l.id ? 'layer-row-selected' : ''}`}>
                        <button className="layer-select-btn" onClick={() => { setSelectedTextId(l.id); setTab('text') }}>
                          <Type size={14} /><span>{l.text.trim().slice(0, 22) || 'Empty text'}</span>
                        </button>
                        <div className="layer-btns">
                          <button onClick={() => moveTextLayer(l.id, 1)} disabled={realIdx === studio.textLayers.length - 1} title="Move forward"><ArrowUp size={13} /></button>
                          <button onClick={() => moveTextLayer(l.id, -1)} disabled={realIdx === 0} title="Move backward"><ArrowDown size={13} /></button>
                          <button onClick={() => patchTextLayer(l.id, { visible: !l.visible })} title="Toggle visibility">{l.visible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                          <button onClick={() => deleteTextLayer(l.id)} title="Delete layer"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    )
                  })}
                  {studio.decoration !== 'none' && (
                    <div className="layer-row">
                      <div className="layer-select-btn"><Sparkles size={14} /><span>Accent · {DECORATION_OPTIONS.find(d => d.id === studio.decoration)?.label}</span></div>
                      <div className="layer-btns">
                        <button onClick={() => updateStudio(prev => ({ ...prev, decorationVisible: !prev.decorationVisible }))} title="Toggle decoration">{studio.decorationVisible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                      </div>
                    </div>
                  )}
                  <div className="layer-row">
                    <div className="layer-select-btn"><Frame size={14} /><span>Frame · {FRAME_OPTIONS.find(f => f.id === studio.frameStyle)?.label}</span></div>
                    <div className="layer-btns">
                      <button onClick={() => updateStudio(prev => ({ ...prev, frameVisible: !prev.frameVisible }))} title="Toggle frame">{studio.frameVisible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                    </div>
                  </div>
                  <div className="layer-row">
                    <div className="layer-select-btn"><ImagePlus size={14} /><span>Photograph {primaryPhoto ? `(${photos.filter(Boolean).length} loaded)` : '(preview art)'}</span></div>
                    <div className="layer-btns">
                      <button onClick={() => updateStudio(prev => ({ ...prev, photoVisible: !prev.photoVisible }))} title="Toggle photo">{studio.photoVisible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                    </div>
                  </div>
                </div>

                <div className="section-line" style={{ marginTop: 8 }}><span>{t(lang, 'localProjects')}</span></div>
                <div className="project-box">
                  <input type="text" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Project name…" />
                  <label className="checkbox-row">
                    <input type="checkbox" checked={saveWithPhoto} onChange={e => setSaveWithPhoto(e.target.checked)} />
                    <span>{t(lang, 'includePhoto')}</span>
                  </label>
                  <div className="transform-row">
                    <button className="mini-chip chip-accent" onClick={handleSaveProject}><Save size={12} /> {t(lang, 'saveLocal')}</button>
                    <button className="mini-chip" onClick={() => exportProjectJson({ name: projectName, updatedAt: Date.now(), state: studio, version: 1 })}><Download size={12} /> JSON</button>
                    <button className="mini-chip" onClick={() => importProjectRef.current?.click()}><FolderOpen size={12} /> {t(lang, 'openFile')}</button>
                    <input ref={importProjectRef} type="file" accept=".json,application/json" className="visually-hidden" onChange={e => handleImportProjectFile(e.target.files?.[0])} />
                  </div>
                  {savedProjects.length > 0 && (
                    <div className="saved-list">
                      {savedProjects.slice(0, 4).map(p => (
                        <div key={p.id} className="saved-item">
                          <button className="saved-open" onClick={() => handleLoadProject(p)}>
                            <b>{p.name}</b><small>{new Date(p.updatedAt).toLocaleDateString()}</small>
                          </button>
                          <button className="saved-del" onClick={() => handleDeleteProject(p.id)} aria-label={`Delete ${p.name}`}><Trash2 size={12} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="export-card">
              <div className="export-icon"><Download size={17} /></div>
              <div>
                <b>{t(lang, 'exportHeading')}</b>
                <small>{t(lang, 'exportSub')}</small>
              </div>
              <button onClick={() => setExportOpen(true)} aria-label="Open export options" title="Export or share">
                <ArrowRight size={16} />
              </button>
            </div>
          </aside>
        </section>

        <section className="promise-strip" id="about">
          <div className="promise-intro"><span className="step-label">{t(lang, 'promiseLabel')}</span><h2>{t(lang, 'promiseTitle1')}<br /><em>{t(lang, 'promiseTitle2')}</em></h2></div>
          <div className="promise-item"><LockKeyhole size={19} /><b>{t(lang, 'promise1Title')}</b><p>{t(lang, 'promise1Body')}</p></div>
          <div className="promise-item"><CloudOff size={19} /><b>{t(lang, 'promise2Title')}</b><p>{t(lang, 'promise2Body')}</p></div>
          <div className="promise-item"><Heart size={19} /><b>{t(lang, 'promise3Title')}</b><p>{t(lang, 'promise3Body')}</p></div>
        </section>
      </main>

      <footer>
        <a className="footer-brand" href="#"><Aperture size={16} /> TASVEER</a>
        <span>Har Tasveer Mein Ek Kahani.</span>
        <span>© 2026 ANISH ENTERPRISES</span>
      </footer>

      {/* EXPORT & QR PRESET MODAL */}
      {exportOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Export creation" onClick={() => setExportOpen(false)}>
          <div className="modal-card modal-scroll" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <div><span className="step-label">{t(lang, 'modalLabel')}</span><h3>{t(lang, 'modalTitle')}</h3></div>
              <button className="icon-button small" onClick={() => setExportOpen(false)} aria-label="Close"><X size={15} /></button>
            </div>
            <label className="field-label">{t(lang, 'format')}
              <div className="transform-row">
                <button className={`mini-chip ${exportFormat === 'image/jpeg' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/jpeg')}>JPEG</button>
                <button className={`mini-chip ${exportFormat === 'image/png' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/png')}>PNG</button>
                {webpOk && <button className={`mini-chip ${exportFormat === 'image/webp' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/webp')}>WebP</button>}
              </div>
            </label>
            <label className="field-label">{t(lang, 'resolution')}
              <select value={exportWidth} onChange={e => setExportWidth(Number(e.target.value))}>
                <option value={1200}>Standard · 1200px wide</option>
                <option value={1800}>High · 1800px wide</option>
                <option value={2400}>Print · 2400px wide</option>
              </select>
            </label>
            {exportFormat !== 'image/png' && (
              <label className="range-control"><span>{t(lang, 'quality')}<small>{exportQuality}%</small></span><input type="range" min="60" max="100" value={exportQuality} onChange={e => setExportQuality(Number(e.target.value))} /></label>
            )}
            <div className="modal-actions">
              <button className="primary-button full-btn" onClick={handleExportDownload} disabled={exporting}><Download size={15} /> {exporting ? t(lang, 'rendering') : t(lang, 'downloadImage')}</button>
              <button className="secondary-button full-btn" onClick={handleExportShare} disabled={exporting}><Share2 size={15} /> {t(lang, 'shareDevice')}</button>
              <button className="secondary-button full-btn" onClick={handleExportHtml} disabled={exporting}><FileCode2 size={15} /> {t(lang, 'htmlCard')}</button>
            </div>

            <div className="qr-section">
              <div className="section-line"><span><QrCode size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />{t(lang, 'qrHeading')}</span></div>
              <div className="qr-row">
                {qrDataUrl && <img className="qr-img" src={qrDataUrl} alt="Design configuration QR code" width={92} height={92} />}
                <div className="qr-meta">
                  <p>{t(lang, 'qrPrivacyNote')}</p>
                  <button className="mini-chip chip-accent" onClick={handleCopyPresetUrl}><Copy size={11} /> {t(lang, 'copyPresetLink')}</button>
                </div>
              </div>
            </div>

            <p className="feature-footnote">{t(lang, 'exportFootnote')}</p>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
