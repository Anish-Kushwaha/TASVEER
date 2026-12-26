# TASVEER

**Har Tasveer Mein Ek Kahani.**

TASVEER is a free, open-source, privacy-first creative photo studio by **ANISH ENTERPRISES**. Create personalised photo art directly in your browser — without accounts, backend services, subscriptions, advertisements, analytics, or cloud photo uploads.

**Live app:** https://anish-kushwaha.online/TASVEER/

## Principles
- Free to use and open source (MIT).
- Browser-only image processing; photos never leave your device.
- No backend, database, accounts, API dependencies, ads, analytics, or remote font requests.
- Camera EXIF metadata is stripped automatically on Canvas export.
- Offline-capable Progressive Web App (`public/sw.js`).
- Local project saving in IndexedDB is strictly opt-in and deletable.

## Features
- **WYSIWYG Canvas 2D Studio** with live drag-to-reposition (photos and text) and drag-and-drop photo import.
- **Multi-layer Typography Studio**: independent text layers, presets (`+ Title`, `+ Subtitle`, `+ Date`, `+ Sign`), duplicate/delete, 6 local font stacks, bold/italic/uppercase, alignment, color swatches + picker, size, letter spacing, opacity, rotation, curved text arc, outline, shadow, background strip, and **card text animations** (`Fade`, `Rise`, `Drift`, `Typewriter`) with live preview.
- **Templates & Frames**: 14 original templates across all blueprint categories (`Minimal`, `Vintage`, `Romantic`, `Editorial`, `Film`, `Polaroid`, `Cinematic`, `Scrapbook`, `Celebration`, `Portrait`, `Collage`) and 9 frame styles including `Polaroid`, `Film strip`, `Scrapbook`, `Postcard`, and `Celebration`.
- **Collage & Decorative Accents**: single photo, 2-up vertical/horizontal splits, and 2×2 4-photo grid, plus procedural vector accents (`Sparkles`, `Botanical`, `Heart seal`, `Post stamp`, `Corner tape`).
- **Effects & Transforms**: 8 artistic effects with intensity slider, brightness/contrast/saturation/warmth, procedural film grain, vignette, zoom, 90° rotation, Flip H/V, Fill/Fit, 6 preset aspect ratios, and custom W:H ratio input.
- **Undo / Redo & Layers**: history stack with `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, and `Ctrl/Cmd+Y`, layer visibility toggles, and z-order reordering.
- **Export, Share & Local Projects**: JPEG / PNG / WebP export (`1200` / `1800` / `2400px`, quality slider), Web Share API with download fallback, self-contained offline HTML memory cards (with accessible CSS animations respecting `prefers-reduced-motion`), privacy-safe **Design Recipe QR** (encodes only visual settings — never photos or text), URL `#preset=` import, opt-in IndexedDB projects, and `.tasveer.json` import/export.
- **Languages & Themes**: English and Hindi (`हिन्दी`) UI switcher, plus light and dark themes. *(Urdu UI is planned after RTL shaping validation.)*

## Development & Tests
```bash
npm install
npm run dev       # Local dev server
npm test          # Vitest unit tests
npm run build     # Typecheck + production bundle
```

## Documentation
- [Master Development Blueprint](docs/BLUEPRINT.md)
- [Privacy Principles](docs/PRIVACY.md)
- [Contributing Guide](docs/CONTRIBUTING.md)
- [Asset & Dependency Licences](docs/ASSET-LICENCES.md)

## Status
**Live — v0.2 Studio Release.** Deployed statically via GitHub Actions to GitHub Pages.

## License
MIT. See [LICENSE](LICENSE).
