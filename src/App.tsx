import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlignCenter, AlignLeft, AlignRight, Aperture, ArrowDown, ArrowRight, ArrowUp,
  Check, CloudOff, Copy, Download, Eye, EyeOff, FileCode2, FlipHorizontal, FlipVertical,
  FolderOpen, Frame, Heart, ImagePlus, Layers3, LockKeyhole, Menu, Moon,
  Plus, Redo2, RotateCw, Save, Share2, SlidersHorizontal, Sparkles, Sun,
  Trash2, Type, Undo2, X,
} from 'lucide-react'
import { renderComposition } from './canvas/renderComposition'
import {
  CATEGORIES, COLOR_PRESETS, DEFAULT_STUDIO_STATE, EFFECT_OPTIONS, FONT_OPTIONS,
  FRAME_OPTIONS, RATIOS, TEMPLATES, createTextLayer,
  type ExportFormat, type LocalProjectRecord, type StudioState, type Tab, type TextLayer, type Theme,
} from './types'
import {
  downloadBlob, exportMemoryCardHtml, exportProjectJson, isWebpSupported,
  loadImageElement, renderToBlob, shareOrDownload,
} from './utils/export'
import { deleteLocalProject, listLocalProjects, saveLocalProject } from './utils/storage'

const MAX_HISTORY = 40

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('tasveer-theme')
    return saved === 'dark' ? 'dark' : 'light'
  })
  const [tab, setTab] = useState<Tab>('templates')
  const [category, setCategory] = useState('All')
  const [menuOpen, setMenuOpen] = useState(false)
  const [studio, setStudio] = useState<StudioState>(DEFAULT_STUDIO_STATE)
  const [past, setPast] = useState<StudioState[]>([])
  const [future, setFuture] = useState<StudioState[]>([])

  const [photo, setPhoto] = useState<string | null>(null)
  const [photoEl, setPhotoEl] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const [selectedTextId, setSelectedTextId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/jpeg')
  const [exportWidth, setExportWidth] = useState(1800)
  const [exportQuality, setExportQuality] = useState(92)
  const [exporting, setExporting] = useState(false)

  const [savedProjects, setSavedProjects] = useState<LocalProjectRecord[]>([])
  const [projectName, setProjectName] = useState('Untitled moment')
  const [saveWithPhoto, setSaveWithPhoto] = useState(false)

  const webpOk = useMemo(() => isWebpSupported(), [])
  const inputRef = useRef<HTMLInputElement>(null)
  const importProjectRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dragStateRef = useRef<{
    mode: 'photo' | 'text'
    layerId?: string
    startX: number
    startY: number
    origX: number
    origY: number
    snapshot: StudioState
  } | null>(null)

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

  // Theme sync
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('tasveer-theme', theme)
  }, [theme])

  // Load saved local projects list
  useEffect(() => {
    listLocalProjects().then(setSavedProjects).catch(() => {})
  }, [])

  // Decode photo into HTMLImageElement
  useEffect(() => {
    if (!photo) { setPhotoEl(null); return }
    let cancelled = false
    loadImageElement(photo)
      .then(img => { if (!cancelled) setPhotoEl(img) })
      .catch(() => { if (!cancelled) showToast('Could not decode this image file.') })
    return () => { cancelled = true }
  }, [photo, showToast])

  // Revoke blob URLs on unmount / replace
  useEffect(() => () => { if (photo && photo.startsWith('blob:')) URL.revokeObjectURL(photo) }, [photo])

  // Render live WYSIWYG canvas preview
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderComposition(canvas, studio, photoEl, 920)
  }, [studio, photoEl])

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

  const visibleTemplates = TEMPLATES.filter(t => category === 'All' || t.category === category)
  const selectedText = studio.textLayers.find(l => l.id === selectedTextId) ?? null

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
    setPhoto(previous => {
      if (previous && previous.startsWith('blob:')) URL.revokeObjectURL(previous)
      return url
    })
    setFileName(file.name)
    showToast('Photo loaded locally on this device.')
  }

  function applyTemplate(name: string) {
    const tpl = TEMPLATES.find(t => t.name === name)
    if (!tpl) return
    updateStudio(prev => ({
      ...prev,
      selectedTemplate: tpl.name,
      frameStyle: tpl.frameStyle,
      frameVisible: true,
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
    setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return null })
    setFileName('')
    setSelectedTextId(null)
    updateStudio(() => DEFAULT_STUDIO_STATE)
    showToast('Canvas reset.')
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

    // Hit test visible text layers top-down
    let hitLayer: TextLayer | undefined
    for (let i = studio.textLayers.length - 1; i >= 0; i--) {
      const l = studio.textLayers[i]
      if (!l.visible) continue
      const dx = Math.abs(px - l.x)
      const dy = Math.abs(py - l.y)
      if (dx < 26 && dy < 9) {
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
    } else if (photo && studio.photoVisible) {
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
      const { blob, filename } = await renderToBlob(studio, photo, exportFormat, exportWidth, exportQuality / 100)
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
      const { blob, filename } = await renderToBlob(studio, photo, exportFormat, exportWidth, exportQuality / 100)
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
      await exportMemoryCardHtml(studio, photo, projectName || 'A TASVEER Moment')
      showToast('Downloaded offline HTML memory card.')
    } catch {
      showToast('Could not create HTML memory card.')
    } finally {
      setExporting(false)
    }
  }

  // Local project persistence (opt-in IndexedDB + JSON)
  async function photoToDataUrl(): Promise<string | null> {
    if (!photo || !saveWithPhoto) return null
    const resp = await fetch(photo)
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
        fileName: saveWithPhoto ? fileName : '',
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
    setStudio(record.state)
    setProjectName(record.name)
    if (record.photoDataUrl) {
      setPhoto(prev => { if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev); return record.photoDataUrl ?? null })
      setFileName(record.fileName || 'Saved photo')
    }
    setSelectedTextId(record.state.textLayers[0]?.id ?? null)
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
          <span className="brand-name">tasveer<span className="brand-dot">.</span><small>BY ANISH ENTERPRISES</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#studio">Studio</a>
          <a href="#templates" onClick={() => setTab('templates')}>Templates</a>
          <a href="#about">Our promise</a>
        </nav>
        <div className="top-actions">
          <span className="free-pill"><span /> Always free</span>
          <button className="icon-button theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle colour theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu size={19} /></button>
          <button className="avatar-button" aria-label="About TASVEER">T</button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav">
          <a href="#studio" onClick={() => setMenuOpen(false)}>Studio</a>
          <a href="#templates" onClick={() => { setTab('templates'); setMenuOpen(false) }}>Templates</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>Our promise</a>
        </div>
      )}

      <main>
        <section className="welcome-row" id="studio">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR LITTLE CREATIVE CORNER</div>
            <h1>Make a moment <em>matter.</em></h1>
            <p className="welcome-copy">Turn the photographs you love into something worth keeping.</p>
          </div>
          <div className="welcome-note"><Heart size={15} /> Made with feeling. Kept forever.</div>
        </section>

        <section className="studio-layout" aria-label="Photo creation studio">
          <div className="editor-panel">
            <div className="panel-heading">
              <div><span className="step-label">01 / THE CANVAS</span><h2>Your canvas</h2></div>
              <div className="canvas-actions">
                <button className="icon-button small" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={14} /></button>
                <button className="icon-button small" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={14} /></button>
                <button className="subtle-button" onClick={resetAll} disabled={!photo && studio.textLayers.length === 0 && !past.length}><RotateCw size={14} /> Reset</button>
              </div>
            </div>

            <div
              className={`canvas-stage ${dragOver ? 'stage-dragover' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]) }}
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
                {photo
                  ? 'Drag your photo or text directly on the canvas to position'
                  : 'Drop a photo here or add one below — works offline too'}
              </div>
            </div>

            <div className="canvas-footer">
              <div className="file-status">
                <span className="status-icon"><LockKeyhole size={14} /></span>
                <span>
                  <b>{photo ? fileName : 'Your photos stay yours'}</b>
                  <small>{photo ? 'Loaded locally on this device' : 'Nothing is uploaded. Ever.'}</small>
                </span>
              </div>
              <button className="primary-button" onClick={() => inputRef.current?.click()}>
                <ImagePlus size={16} />{photo ? 'Change photo' : 'Add your photo'}<ArrowRight size={15} />
              </button>
              <input ref={inputRef} className="visually-hidden" type="file" accept="image/*" onChange={e => handleFile(e.target.files?.[0])} />
            </div>
          </div>

          <aside className="tools-panel">
            <div className="tools-title">
              <div><span className="step-label">02 / MAKE IT YOURS</span><h2>Creative tools</h2></div>
              <button className="icon-button small" aria-label="Rotate photo" title="Rotate photo 90 degrees" onClick={() => updateStudio(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))} disabled={!photo}>
                <RotateCw size={16} />
              </button>
            </div>

            <div className="tool-tabs" role="tablist" aria-label="Creative tools">
              <button className={tab === 'templates' ? 'selected' : ''} onClick={() => setTab('templates')} role="tab" aria-selected={tab === 'templates'}><Frame size={15} />Looks</button>
              <button className={tab === 'adjust' ? 'selected' : ''} onClick={() => setTab('adjust')} role="tab" aria-selected={tab === 'adjust'}><SlidersHorizontal size={15} />Adjust</button>
              <button className={tab === 'text' ? 'selected' : ''} onClick={() => setTab('text')} role="tab" aria-selected={tab === 'text'}><Type size={15} />Text</button>
              <button className={tab === 'layers' ? 'selected' : ''} onClick={() => setTab('layers')} role="tab" aria-selected={tab === 'layers'}><Layers3 size={15} />Layers</button>
            </div>

            {/* LOOKS & FRAMES TAB */}
            {tab === 'templates' && (
              <div className="tool-content" id="templates">
                <div className="section-line"><span>CHOOSE A FEELING</span><button className="text-link" onClick={() => setCategory('All')}>Show all <ArrowRight size={12} /></button></div>
                <div className="category-row">
                  {CATEGORIES.map(c => (
                    <button key={c} className={category === c ? 'category-active' : ''} onClick={() => setCategory(c)}>{c}</button>
                  ))}
                </div>
                <div className="template-grid">
                  {visibleTemplates.map(t => (
                    <button key={t.name} className={`template-card ${studio.selectedTemplate === t.name ? 'template-selected' : ''}`} onClick={() => applyTemplate(t.name)}>
                      <span className={`template-thumb thumb-${t.tone}`}>
                        <span className="thumb-inner"><i /><b>{t.thumbLabel}</b><small>{t.note}</small></span>
                        {studio.selectedTemplate === t.name && <i className="chosen-check"><Check size={12} /></i>}
                      </span>
                      <span className="template-name">{t.name}</span>
                      <span className="template-type">{t.category}</span>
                    </button>
                  ))}
                </div>
                <div className="section-line" style={{ marginTop: 18 }}><span>FRAME STYLE</span></div>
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
              </div>
            )}

            {/* ADJUST & EFFECTS TAB */}
            {tab === 'adjust' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>ARTISTIC EFFECT</span><button className="text-link" onClick={resetAdjustments}>Reset all</button></div>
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

                <div className="section-line"><span>TRANSFORM & CROP</span></div>
                <label className="range-control"><span>Zoom<small>{studio.zoom}%</small></span><input type="range" min="100" max="220" value={studio.zoom} onChange={e => updateStudio(prev => ({ ...prev, zoom: Number(e.target.value) }), false)} disabled={!photo} /></label>
                <div className="transform-row">
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))} disabled={!photo}><RotateCw size={12} /> 90°</button>
                  <button className={`mini-chip ${studio.flipX ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, flipX: !prev.flipX }))} disabled={!photo}><FlipHorizontal size={12} /> Flip H</button>
                  <button className={`mini-chip ${studio.flipY ? 'chip-active' : ''}`} onClick={() => updateStudio(prev => ({ ...prev, flipY: !prev.flipY }))} disabled={!photo}><FlipVertical size={12} /> Flip V</button>
                  <button className="mini-chip" onClick={() => updateStudio(prev => ({ ...prev, fitMode: prev.fitMode === 'cover' ? 'contain' : 'cover', panX: 0, panY: 0 }))} disabled={!photo}>{studio.fitMode === 'cover' ? 'Fill' : 'Fit'}</button>
                </div>
                <label className="field-label">Canvas ratio
                  <select value={studio.ratio} onChange={e => updateStudio(prev => ({ ...prev, ratio: e.target.value }))}>
                    {RATIOS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </label>
              </div>
            )}

            {/* TYPOGRAPHY STUDIO TAB (MULTI-LAYER CENTERPIECE) */}
            {tab === 'text' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>TYPOGRAPHY STUDIO</span><span className="count-tag">{studio.textLayers.length} layer{studio.textLayers.length === 1 ? '' : 's'}</span></div>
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
                    <label className="field-label">Your message
                      <textarea rows={2} value={selectedText.text} placeholder="Write something meaningful…" onChange={e => patchTextLayer(selectedText.id, { text: e.target.value }, false)} />
                    </label>
                    <label className="field-label">Typeface (local)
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

                    <div className="toggle-row">
                      <button className={`mini-chip ${selectedText.shadow ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { shadow: !selectedText.shadow })}>Shadow</button>
                      <button className={`mini-chip ${selectedText.outline ? 'chip-active' : ''}`} onClick={() => patchTextLayer(selectedText.id, { outline: !selectedText.outline })}>Outline</button>
                      {selectedText.outline && <input type="color" className="color-picker small-picker" value={selectedText.outlineColor} onChange={e => patchTextLayer(selectedText.id, { outlineColor: e.target.value }, false)} aria-label="Outline color" />}
                      <button className={`mini-chip ${selectedText.bgEnabled && Math.abs(selectedText.curve) <= 3 ? 'chip-active' : ''}`} disabled={Math.abs(selectedText.curve) > 3} title={Math.abs(selectedText.curve) > 3 ? 'Strip is available for straight text' : 'Add background strip behind text'} onClick={() => patchTextLayer(selectedText.id, { bgEnabled: !selectedText.bgEnabled })}>Strip</button>
                      {selectedText.bgEnabled && Math.abs(selectedText.curve) <= 3 && <input type="color" className="color-picker small-picker" value={selectedText.bgColor} onChange={e => patchTextLayer(selectedText.id, { bgColor: e.target.value }, false)} aria-label="Strip background color" />}
                    </div>
                  </div>
                ) : (
                  <p className="feature-footnote">Tap <b>+ Title</b>, <b>+ Subtitle</b>, <b>+ Date</b>, or <b>+ Sign</b> to add an independent text layer. Drag text directly on the canvas to position it.</p>
                )}
              </div>
            )}

            {/* LAYERS & LOCAL PROJECTS TAB */}
            {tab === 'layers' && (
              <div className="tool-content control-content scroll-pane">
                <div className="section-line"><span>COMPOSITION LAYERS</span><span className="count-tag">{studio.textLayers.length + 2}</span></div>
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
                  <div className="layer-row">
                    <div className="layer-select-btn"><Frame size={14} /><span>Frame · {FRAME_OPTIONS.find(f => f.id === studio.frameStyle)?.label}</span></div>
                    <div className="layer-btns">
                      <button onClick={() => updateStudio(prev => ({ ...prev, frameVisible: !prev.frameVisible }))} title="Toggle frame">{studio.frameVisible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                    </div>
                  </div>
                  <div className="layer-row">
                    <div className="layer-select-btn"><ImagePlus size={14} /><span>Photograph {photo ? '' : '(preview art)'}</span></div>
                    <div className="layer-btns">
                      <button onClick={() => updateStudio(prev => ({ ...prev, photoVisible: !prev.photoVisible }))} title="Toggle photo">{studio.photoVisible ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                    </div>
                  </div>
                </div>

                <div className="section-line" style={{ marginTop: 8 }}><span>LOCAL PROJECTS (ON DEVICE)</span></div>
                <div className="project-box">
                  <input type="text" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Project name…" />
                  <label className="checkbox-row">
                    <input type="checkbox" checked={saveWithPhoto} onChange={e => setSaveWithPhoto(e.target.checked)} />
                    <span>Include photo in local browser storage</span>
                  </label>
                  <div className="transform-row">
                    <button className="mini-chip chip-accent" onClick={handleSaveProject}><Save size={12} /> Save local</button>
                    <button className="mini-chip" onClick={() => exportProjectJson({ name: projectName, updatedAt: Date.now(), state: studio, version: 1 })}><Download size={12} /> JSON</button>
                    <button className="mini-chip" onClick={() => importProjectRef.current?.click()}><FolderOpen size={12} /> Open</button>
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
                <b>Your creation, your way.</b>
                <small>Export PNG / JPEG / WebP, share, or save HTML card.</small>
              </div>
              <button onClick={() => setExportOpen(true)} aria-label="Open export options" title="Export or share">
                <ArrowRight size={16} />
              </button>
            </div>
          </aside>
        </section>

        <section className="promise-strip" id="about">
          <div className="promise-intro"><span className="step-label">A PROMISE, NOT A FEATURE</span><h2>Your memories<br /><em>stay yours.</em></h2></div>
          <div className="promise-item"><LockKeyhole size={19} /><b>Private by design</b><p>Your photos are processed on your device. No uploads. EXIF stripped on export.</p></div>
          <div className="promise-item"><CloudOff size={19} /><b>No accounts. No cloud.</b><p>No sign-ups, servers, subscriptions, or hidden costs.</p></div>
          <div className="promise-item"><Heart size={19} /><b>Free. Always.</b><p>Open source, made for everyone, with care.</p></div>
        </section>
      </main>

      <footer>
        <a className="footer-brand" href="#"><Aperture size={16} /> TASVEER</a>
        <span>Har Tasveer Mein Ek Kahani.</span>
        <span>© 2026 ANISH ENTERPRISES</span>
      </footer>

      {/* EXPORT MODAL */}
      {exportOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Export creation" onClick={() => setExportOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <div><span className="step-label">LOCAL EXPORT</span><h3>Save or share</h3></div>
              <button className="icon-button small" onClick={() => setExportOpen(false)} aria-label="Close"><X size={15} /></button>
            </div>
            <label className="field-label">Format
              <div className="transform-row">
                <button className={`mini-chip ${exportFormat === 'image/jpeg' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/jpeg')}>JPEG</button>
                <button className={`mini-chip ${exportFormat === 'image/png' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/png')}>PNG</button>
                {webpOk && <button className={`mini-chip ${exportFormat === 'image/webp' ? 'chip-active' : ''}`} onClick={() => setExportFormat('image/webp')}>WebP</button>}
              </div>
            </label>
            <label className="field-label">Resolution
              <select value={exportWidth} onChange={e => setExportWidth(Number(e.target.value))}>
                <option value={1200}>Standard · 1200px wide</option>
                <option value={1800}>High · 1800px wide</option>
                <option value={2400}>Print · 2400px wide</option>
              </select>
            </label>
            {exportFormat !== 'image/png' && (
              <label className="range-control"><span>Quality<small>{exportQuality}%</small></span><input type="range" min="60" max="100" value={exportQuality} onChange={e => setExportQuality(Number(e.target.value))} /></label>
            )}
            <div className="modal-actions">
              <button className="primary-button full-btn" onClick={handleExportDownload} disabled={exporting}><Download size={15} /> {exporting ? 'Rendering…' : 'Download image'}</button>
              <button className="secondary-button full-btn" onClick={handleExportShare} disabled={exporting}><Share2 size={15} /> Share to device</button>
              <button className="secondary-button full-btn" onClick={handleExportHtml} disabled={exporting}><FileCode2 size={15} /> Self-contained HTML card</button>
            </div>
            <p className="feature-footnote">Everything renders locally in your browser via Canvas 2D. Camera EXIF metadata is stripped automatically.</p>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
