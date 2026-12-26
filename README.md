# TASVEER

**Har Tasveer Mein Ek Kahani.**

TASVEER is a free, open-source, privacy-first **Multilingual Text Portrait Studio** by **ANISH ENTERPRISES**. Upload any photograph and **rebuild the entire person purely out of repeating words with the same meaning across 36 world & Indian languages** — directly in your browser, with zero backend, zero uploads, and zero tracking.

**Live app:** https://anish-kushwaha.online/TASVEER/

## Core capabilities
- **Fluid Pure-Text Portrait Engine (`v0.4`)** (`src/canvas/textPortraitEngine.ts`):
  - **Gaussian luminance smoothing** + **smoothstep tone curves** + **Sobel facial contour boosting** so faces, eyes, lips, and shadows glide smoothly without jagged pixel steps (`0%` photo underlay by default).
  - **Per-word linear RGB gradient shading** samples left, center, and right colors under every single word so color flows naturally across cheekbones and eyelids.
  - **Smart Anti-Repeat Deck + Golden-Ratio Row Stagger**: guarantees every active language cycles before repeating, avoiding horizontal repeats and vertical row stacking.
- **36 Languages & Offline Meaning Packs** (`src/data/multilingual.ts`):
  - **13 Indian languages** (`हिन्दी`, `اردو`, `বাংলা`, `ਪੰਜਾਬੀ`, `मराठी`, `ગુજરાતી`, `தமிழ்`, `తెలుగు`, `ಕನ್ನಡ`, `മലയാളം`, `ଓଡ଼ିଆ`, `অসমীয়া`, `संस्कृतम्`) + **English** + **22 global languages** (`العربية`, `فارسی`, `עברית`, `Türkçe`, `Français`, `Español`, `Italiano`, `Deutsch`, `Português`, `Nederlands`, `Polski`, `Svenska`, `Ελληνικά`, `Русский`, `Українська`, `Kiswahili`, `Bahasa Indonesia`, `Tiếng Việt`, `ไทย`, `日本語`, `한국어`, `中文`).
  - Proper **RTL rendering** for Urdu, Arabic, Persian, and Hebrew.
  - **10 ready same-meaning phrase packs** + offline word glossary (all 36 languages enabled by default for maximum variety). Custom phrases outside the offline library remain editable per language without any external API call.
- **4 Pure-Text Rendering Modes**: `Contour Sharp`, `Color Text`, `Sculpted Ink`, and `Micro Text`.
- **Exports & Privacy**: infinitely scalable **Vector SVG** (`<text>` nodes), high-res **PNG / JPEG / WebP** (EXIF stripped), Web Share API, self-contained HTML poster, privacy-safe **Design Recipe QR** (settings + language codes only — never photos or messages), and opt-in **IndexedDB / `.tasveer.json`** local projects.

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
