# TASVEER

**Har Tasveer Mein Ek Kahani.**

TASVEER is a free, open-source, privacy-first **Multilingual Text Portrait Studio** by **ANISH ENTERPRISES**. Upload any photograph and **rebuild the entire person purely out of ultra-fine repeating words with the same meaning across 102 world & Indian languages** — directly in your browser, with zero backend, zero uploads, and zero tracking.

**Live app:** https://anish-kushwaha.online/TASVEER/

## Core capabilities (`v0.5`)
- **Ultra-HD Micro-Text Engine** (`src/canvas/textPortraitEngine.ts`):
  - **440px luminance/RGB sampling** with Gaussian smoothing, smoothstep tone mapping, and Sobel facial contour boosting.
  - Micro-text sizing down to **`3.5px`** (default **`6.5px`**) + per-word linear RGB gradient shading + font/width caching & background culling for blazing-fast high-megapixel renders (`0%` photo underlay by default).
  - **Smart Anti-Repeat Deck + Golden-Ratio Stagger**: cycles through all **102 languages** before repeating any, avoiding horizontal repeats and vertical row stacking.
- **102 Authentic Languages** (`src/data/multilingual.ts`):
  - All **102 languages** enabled by default — including **20 South Asian languages** (`Hindi`, `Urdu`, `Bengali`, `Punjabi`, `Marathi`, `Gujarati`, `Tamil`, `Telugu`, `Kannada`, `Malayalam`, `Odia`, `Assamese`, `Sanskrit`, `Nepali`, `Maithili`, `Bhojpuri`, `Konkani`, `Sinhala`, `Sindhi`, `English`), **8 RTL scripts** (`Urdu`, `Sindhi`, `Arabic`, `Persian`, `Pashto`, `Kurdish`, `Hebrew`, `Yiddish` — auto RTL), European, Caucasus, East/Southeast Asian, African, and Oceanic languages.
  - Full 102-language coverage for `"I love you"` & `"Thank you"`, rich multi-language packs for `"Forever yours"`, `"Happy Birthday"`, `"Every photo tells a story"`, `"My family"`, `"Keep smiling"`, `"Friends forever"`, `"Peace and light"`, and `"My everything"`, plus searchable language filter & quick chips (`All 102`, `Indian 20`, `Global 36`, `RTL 8`).
- **Interactive Zoom In / Out (`1× – 8×`)**:
  - Smooth `−` / `+` buttons, **`1×–8×` slider**, **mouse-wheel zoom**, **touch pinch-to-zoom**, **double-click (`1× ↔ 3×`)**, and **drag-to-pan** when zoomed in.
  - Toggleable **`HD 1.6K` / `Ultra 2.4K`** live canvas backing resolution so micro-words remain razor-sharp while zooming inside the site.
- **Exports & Privacy**:
  - **`2000px` HD / `3200px` 4K (~13 MP) / `4800px` Ultra (~29 MP) / `6000px` Gallery (~45 MP)** PNG, JPEG, and WebP (EXIF stripped).
  - Infinite **Vector SVG** (`<text>` nodes), Web Share API, self-contained HTML poster, compact privacy-safe **Design Recipe QR** (encodes all-102 as `'*'`, zero photos or private messages), and opt-in **IndexedDB / `.tasveer.json`** local projects.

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
