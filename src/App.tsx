import { useEffect, useRef, useState } from 'react'
import {
  Aperture, ArrowRight, Check, CloudOff, Download, Frame, Heart,
  ImagePlus, Layers3, LockKeyhole, Menu, Moon, MoreHorizontal,
  RotateCw, SlidersHorizontal, Sparkles, Sun, Type,
} from 'lucide-react'

type Theme = 'light' | 'dark'
type Tab = 'templates' | 'adjust' | 'text' | 'layers'

const categories = ['All', 'Minimal', 'Vintage', 'Romantic', 'Editorial', 'Film']
const templates = [
  { name: 'Soft ivory', category: 'Minimal', tone: 'ivory', note: 'A quiet kind of beautiful' },
  { name: 'Golden hour', category: 'Vintage', tone: 'gold', note: 'Keep this moment close' },
  { name: 'Love letter', category: 'Romantic', tone: 'rose', note: 'You are my favourite place' },
  { name: 'The weekend', category: 'Editorial', tone: 'paper', note: 'A little piece of forever' },
  { name: '35mm memories', category: 'Film', tone: 'film', note: 'Collected moments' },
  { name: 'Sunday journal', category: 'Minimal', tone: 'sage', note: 'Made of little things' },
]

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('tasveer-theme')
    return saved === 'dark' ? 'dark' : 'light'
  })
  const [tab, setTab] = useState<Tab>('templates')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState('Soft ivory')
  const [photo, setPhoto] = useState<string | null>(null)
  const [fileName, setFileName] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [warmth, setWarmth] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)
  const [ratio, setRatio] = useState('4:5')
  const [exporting, setExporting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('tasveer-theme', theme)
  }, [theme])

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo) }, [photo])

  const visibleTemplates = templates.filter(t => category === 'All' || t.category === category)

  function resetEdits() {
    setBrightness(100); setContrast(100); setSaturation(100); setWarmth(0)
    setZoom(100); setRotation(0); setRatio('4:5')
  }

  function exportImage() {
    if (!photo) return
    setExporting(true)
    const image = new Image()
    image.onload = () => {
      const [rw, rh] = ratio.split(':').map(Number)
      const width = 1600
      const height = Math.round(width * rh / rw)
      const canvas = document.createElement('canvas')
      canvas.width = rotation % 180 === 0 ? width : height
      canvas.height = rotation % 180 === 0 ? height : width
      const ctx = canvas.getContext('2d')
      if (!ctx) { setExporting(false); window.alert('Could not prepare this image. Please try again.'); return }
      ctx.fillStyle = '#f2ece4'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate(rotation * Math.PI / 180)
      const outW = rotation % 180 === 0 ? width : height
      const outH = rotation % 180 === 0 ? height : width
      const scale = Math.max(outW / image.width, outH / image.height) * zoom / 100
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${Math.max(0, warmth) / 180}) hue-rotate(${Math.min(0, warmth) * .35}deg)`
      ctx.drawImage(image, -image.width * scale / 2, -image.height * scale / 2, image.width * scale, image.height * scale)
      ctx.filter = 'none'
      canvas.toBlob(blob => {
        if (!blob) { setExporting(false); window.alert('Export failed. Please try again.'); return }
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.href = url; link.download = 'tasveer-creation.jpg'; link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 1500)
        setExporting(false)
      }, 'image/jpeg', .94)
    }
    image.onerror = () => { setExporting(false); window.alert('This photo could not be exported. Try another image.') }
    image.src = photo
  }

  function handleFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      window.alert('Please choose a valid image file.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      window.alert('Please choose an image smaller than 20 MB.')
      return
    }
    const url = URL.createObjectURL(file)
    setPhoto(previous => {
      if (previous) URL.revokeObjectURL(previous)
      return url
    })
    setFileName(file.name)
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
          <a href="#templates">Templates</a>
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

      {menuOpen && <div className="mobile-nav"><a href="#studio" onClick={() => setMenuOpen(false)}>Studio</a><a href="#templates" onClick={() => setMenuOpen(false)}>Templates</a><a href="#about" onClick={() => setMenuOpen(false)}>Our promise</a></div>}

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
              <button className="subtle-button" onClick={() => { setPhoto(null); setFileName(''); resetEdits() }} disabled={!photo}><RotateCw size={14}/> Reset</button>
            </div>
            <div className="canvas-stage">
              <div className={`artboard artboard-${templates.find(t => t.name === selected)?.tone ?? 'ivory'} ${photo ? 'has-photo' : ''}`}>
                {photo ? <img className="uploaded-photo" src={photo} alt="Your uploaded creation" style={{ filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${Math.max(0, warmth) / 180}) hue-rotate(${Math.min(0, warmth) * .35}deg)`, transform: `scale(${zoom / 100}) rotate(${rotation}deg)` }} /> : (
                  <div className="sample-art">
                    <div className="sample-sun" />
                    <div className="sample-hill hill-one" />
                    <div className="sample-hill hill-two" />
                    <div className="sample-caption"><span>THE ART OF</span><strong>remembering</strong><small>little things, lovely days</small></div>
                  </div>
                )}
                <div className="artboard-label"><span>{photo ? 'YOUR PHOTO' : 'A TASVEER MOMENT'}</span><i /></div>
              </div>
              {!photo && <div className="canvas-hint"><Sparkles size={13}/> A little preview to get you inspired</div>}
            </div>
            <div className="canvas-footer">
              <div className="file-status"><span className="status-icon"><LockKeyhole size={14}/></span><span><b>{photo ? fileName : 'Your photos stay yours'}</b><small>{photo ? 'Loaded locally on this device' : 'Nothing is uploaded. Ever.'}</small></span></div>
              <button className="primary-button" onClick={() => inputRef.current?.click()}><ImagePlus size={16}/>{photo ? 'Change photo' : 'Add your photo'}<ArrowRight size={15}/></button>
              <input ref={inputRef} className="visually-hidden" type="file" accept="image/*" onChange={e => handleFile(e.target.files?.[0])}/>
            </div>
          </div>

          <aside className="tools-panel">
            <div className="tools-title"><div><span className="step-label">02 / MAKE IT YOURS</span><h2>Creative tools</h2></div><button className="icon-button small" aria-label="Rotate photo" title="Rotate photo 90 degrees" onClick={() => setRotation(v => (v + 90) % 360)} disabled={!photo}><RotateCw size={16}/></button></div>
            <div className="tool-tabs" role="tablist" aria-label="Creative tools">
              <button className={tab === 'templates' ? 'selected' : ''} onClick={() => setTab('templates')} role="tab"><Frame size={15}/>Looks</button>
              <button className={tab === 'adjust' ? 'selected' : ''} onClick={() => setTab('adjust')} role="tab"><SlidersHorizontal size={15}/>Adjust</button>
              <button className={tab === 'text' ? 'selected' : ''} onClick={() => setTab('text')} role="tab"><Type size={15}/>Text</button>
              <button className={tab === 'layers' ? 'selected' : ''} onClick={() => setTab('layers')} role="tab"><Layers3 size={15}/>Layers</button>
            </div>

            {tab === 'templates' && <div className="tool-content" id="templates">
              <div className="section-line"><span>CHOOSE A FEELING</span><button className="text-link">Explore all <ArrowRight size={12}/></button></div>
              <div className="category-row">{categories.map(c => <button key={c} className={category === c ? 'category-active' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div>
              <div className="template-grid">{visibleTemplates.map(t => <button key={t.name} className={`template-card ${selected === t.name ? 'template-selected' : ''}`} onClick={() => setSelected(t.name)}>
                <span className={`template-thumb thumb-${t.tone}`}><span className="thumb-inner"><i/><b>{t.name === 'Soft ivory' ? 'a moment' : t.name === 'Golden hour' ? 'golden' : t.name === 'Love letter' ? 'dear you' : t.name === 'The weekend' ? 'weekend' : t.name === '35mm memories' ? '35 mm' : 'little joys'}</b><small>{t.note}</small></span>{selected === t.name && <i className="chosen-check"><Check size={12}/></i>}</span>
                <span className="template-name">{t.name}</span><span className="template-type">{t.category}</span>
              </button>)}</div>
              <div className="coming-note"><Sparkles size={14}/><span><b>More ways to create</b><small>New original looks are on the way.</small></span></div>
            </div>}

            {tab === 'adjust' && <div className="tool-content control-content">
              <div className="section-line"><span>IMAGE ADJUSTMENTS</span><button className="text-link" onClick={resetEdits}>Reset all</button></div>
              <label className="range-control"><span>Brightness<small>{brightness}%</small></span><input type="range" min="50" max="150" value={brightness} onChange={e => setBrightness(Number(e.target.value))} disabled={!photo}/></label>
              <label className="range-control"><span>Contrast<small>{contrast}%</small></span><input type="range" min="50" max="150" value={contrast} onChange={e => setContrast(Number(e.target.value))} disabled={!photo}/></label>
              <label className="range-control"><span>Saturation<small>{saturation}%</small></span><input type="range" min="0" max="200" value={saturation} onChange={e => setSaturation(Number(e.target.value))} disabled={!photo}/></label>
              <label className="range-control"><span>Warmth<small>{warmth > 0 ? '+' : ''}{warmth}</small></span><input type="range" min="-50" max="50" value={warmth} onChange={e => setWarmth(Number(e.target.value))} disabled={!photo}/></label>
              <label className="range-control"><span>Zoom<small>{zoom}%</small></span><input type="range" min="100" max="180" value={zoom} onChange={e => setZoom(Number(e.target.value))} disabled={!photo}/></label>
              <label className="field-label">Canvas ratio<select value={ratio} onChange={e => setRatio(e.target.value)}><option value="4:5">Portrait · 4:5</option><option value="1:1">Square · 1:1</option><option value="3:2">Landscape · 3:2</option><option value="9:16">Story · 9:16</option></select></label>
              {!photo && <p className="feature-footnote">Add a photo to start adjusting your image.</p>}
            </div>}
            {tab === 'text' && <div className="tool-content control-content"><div className="section-line"><span>ADD YOUR WORDS</span><span className="soon-tag">COMING NEXT</span></div><label className="field-label">Your message<input type="text" placeholder="Write something meaningful…" disabled /></label><label className="field-label">Typeface<select disabled><option>Editorial serif</option></select></label><p className="feature-footnote">Typography controls will be connected to the canvas renderer in the next phase.</p></div>}
            {tab === 'layers' && <div className="tool-content control-content"><div className="section-line"><span>YOUR COMPOSITION</span><span className="soon-tag">COMING NEXT</span></div><div className="layer-row"><ImagePlus size={16}/><span>Photograph</span><small>{photo ? 'Loaded' : 'Empty'}</small></div><div className="layer-row"><Type size={16}/><span>Typography</span><small>Not added</small></div><div className="layer-row"><Frame size={16}/><span>Frame & texture</span><small>{selected}</small></div><p className="feature-footnote">Layer ordering and editing will arrive with the composition engine.</p></div>}

            <div className="export-card"><div className="export-icon"><Download size={17}/></div><div><b>Your creation, your way.</b><small>{photo ? "Export a high-quality image to your device." : "Add a photo to enable export."}</small></div><button onClick={exportImage} disabled={!photo || exporting} aria-label="Export image" title="Download your creation">{exporting ? <span className="export-spinner"/> : <ArrowRight size={16}/>}</button></div>
          </aside>
        </section>

        <section className="promise-strip" id="about">
          <div className="promise-intro"><span className="step-label">A PROMISE, NOT A FEATURE</span><h2>Your memories<br/><em>stay yours.</em></h2></div>
          <div className="promise-item"><LockKeyhole size={19}/><b>Private by design</b><p>Your photos are processed on your device. No uploads.</p></div>
          <div className="promise-item"><CloudOff size={19}/><b>No accounts. No cloud.</b><p>No sign-ups, servers, subscriptions, or hidden costs.</p></div>
          <div className="promise-item"><Heart size={19}/><b>Free. Always.</b><p>Open source, made for everyone, with care.</p></div>
        </section>
      </main>
      <footer><a className="footer-brand" href="#"><Aperture size={16}/> TASVEER</a><span>Har Tasveer Mein Ek Kahani.</span><span>© 2026 ANISH ENTERPRISES</span></footer>
    </div>
  )
}

export default App
