# TASVEER

**Har Tasveer Mein Ek Kahani.**

TASVEER is a free, open-source, privacy-first **Multilingual Text Portrait Studio** by **ANISH ENTERPRISES**. Upload any photograph and **rebuild the entire person purely out of repeating words with the same meaning across multiple languages** — directly in your browser, with zero backend, zero uploads, and zero tracking.

**Live app:** https://anish-kushwaha.online/TASVEER/

## Core capabilities
- **100% Pure-Text Portrait Reconstruction** (`src/canvas/textPortraitEngine.ts`): samples RGB color, perceptual luminance, and Sobel facial contours (`eyes`, `nose`, `lips`, `hair`, `silhouette`) so the entire portrait is formed completely out of typography (`0%` photo underlay by default).
- **19 Languages & Offline Meaning Packs** (`src/data/multilingual.ts`): English, Hindi (`हिन्दी`), Urdu (`اردو` RTL), Bengali (`বাংলা`), Punjabi (`ਪੰਜਾਬੀ`), Marathi (`मराठी`), Tamil (`தமிழ்`), Telugu (`తెలుగు`), Sanskrit (`संस्कृतम्`), Arabic (`العربية` RTL), French, Spanish, Italian, German, Portuguese, Russian, Japanese (`日本語`), Korean (`한국어`), and Chinese (`中文`).
  - Includes 10 ready multilingual phrase packs (`I love you`, `Forever yours`, `Every photo tells a story`, `Happy Birthday`, `Keep smiling`, `Family`, `Thank you`, `Friends forever`, `Peace and light`, `You are my everything`) + offline word glossary.
  - Because TASVEER has **zero backend or paid translation APIs**, arbitrary custom sentences outside the offline packs stay editable per language without ever sending text online.
- **4 Pure-Text Rendering Modes**: `Color Text` (full photo RGB in words), `Sculpted Ink` (single luxury ink sculpted by size/weight/opacity), `Contour Sharp` (Sobel edge-boosted portraits), and `Micro Text` (ultra-dense fine calligram).
- **Infinite-Resolution Vector SVG Export**: downloads real `<text>` elements for razor-sharp framing at any poster size, alongside high-res **PNG / JPEG / WebP** (EXIF stripped), **Web Share API**, **self-contained HTML poster**, **Design Recipe QR** (visual settings only — never photos or messages), and opt-in **IndexedDB / JSON** local projects.
- **Inspect & Compare**: `1× / 2× / 3×` word zoom inspection, hold-to-peek original photo, drag-to-reposition, Undo/Redo, light/dark themes, and English/Hindi UI toggle.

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

## License
MIT. See [LICENSE](LICENSE).
