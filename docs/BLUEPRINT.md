# TASVEER — Master Development Blueprint

**A free, open-source, privacy-first creative photo studio by ANISH ENTERPRISES.**  
**Tagline:** Har Tasveer Mein Ek Kahani.

## 1. Product promise
TASVEER transforms ordinary photographs into personalised visual creations. It is a static, browser-only application: no backend, database, accounts, subscriptions, advertisements, analytics, tracking, or remote photo processing.

- Free to use; no paid tiers or monetisation.
- Open source and publicly auditable.
- Photos remain on-device during editing.
- Core editing works offline after the app has been loaded/installed once.
- No network request is required to process, preview, or export an image.
- Clear reset, clear-workspace, and local-project deletion controls.

## 2. Platforms
Mobile-first responsive web app, with Android browsers as a primary target; desktop/tablet supported; installable PWA; static GitHub Pages hosting.

## 3. User journey
1. Choose a creation format.
2. Import a photo using file picker (camera capture where supported).
3. Crop, rotate, zoom, pan, and position.
4. Choose frame, effect, background, typography, and message.
5. Preview at export resolution.
6. Download/share image or optionally save a local editable project.

No account or remote upload at any step.

## 4. Functional modules

### Studio & composition
- File picker and drag/drop; mobile camera capture via file input.
- Square, portrait, landscape, story, poster, and custom aspect ratios.
- Crop, rotate, flip, zoom, pan, fit/fill, focal point.
- Background colours, gradients, subtle textures, borders, shadows, spacing.
- Layers for photo, frame, text, decorations, and background.
- Undo/redo and reset.

### Frames & templates
Original minimal, classic, ivory, polaroid, film, editorial, scrapbook, collage, postcard, celebration layouts. Searchable categories and previews. Document asset provenance and licences. Do not copy another product's distinctive UI, templates, text, or branding.

### Effects
Warm Ivory, monochrome, sepia, vintage, cinematic, vivid, soft matte, high contrast, film grain. Adjustable intensity. Non-destructive pipeline. Start with Canvas 2D; add WebGL only if profiling demonstrates a benefit. Graceful fallback for low-memory phones.

### Typography
Editable title, subtitle, caption, date, signature, and custom message. Font family, size, weight, alignment, line/letter spacing, colour, opacity, and placement. Bundle fonts only with redistribution-compatible licences and notices.

### Export & share
PNG/JPEG; WebP when supported. Output dimensions and quality controls with memory limits. Web Share API with download fallback. Optional self-contained HTML memory card. No hosted permanent share URLs because there is no backend. Optional QR may encode a compact, non-sensitive design configuration; never embed a photo/private message by default. Strip EXIF where feasible and document browser/format limitations.

### Local projects
IndexedDB for opt-in local projects only. Do not silently persist original photos; default to session-only photo data. If user chooses “Save project with photo”, explain that it is stored on this device and provide delete/export controls. Versioned documented JSON project format. No cloud sync.

### Accessibility
Keyboard navigation, visible focus, screen-reader labels, adequate contrast, reduced-motion support, scalable text, large touch targets, clear error states. English first; Hindi next; Urdu only after typography/shaping validation.

## 5. Technical architecture
Recommended stack: Vite + TypeScript + React; CSS variables and small design system; Canvas 2D renderer with explicit scene model; IndexedDB only for opt-in local projects; service worker + manifest; Vitest and Playwright where practical; GitHub Actions for checks and Pages deployment.

No API routes, serverless functions, Supabase, Firebase, remote AI, remote image-processing endpoints, analytics, telemetry, tracking scripts, or runtime font requests. Bundle required assets locally.

Suggested structure:
```text
/
├── public/{icons,templates,fonts}/
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── app/
│   ├── components/
│   ├── features/{import,editor,frames,effects,typography,export,projects}/
│   ├── canvas/
│   ├── state/
│   ├── styles/
│   └── utils/
├── docs/{BLUEPRINT.md,PRIVACY.md,CONTRIBUTING.md,ASSET-LICENCES.md}
├── tests/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── LICENSE
└── README.md
```

## 6. Privacy & security
- Never transmit photo bytes, thumbnails, filenames, EXIF, project data, or message text.
- No analytics, telemetry, ad scripts, tracking pixels, remote fonts, accounts, auth, or payments.
- Validate decoded file type where practical; do not trust extensions alone.
- Enforce configurable file-size and pixel limits before decode.
- Handle malformed/unsupported/oversized images safely.
- Revoke object URLs and release canvas/image resources.
- Render user text as text, never injected HTML.
- Keep dependencies minimal, pinned, and reviewed; enable dependency/secret scanning.
- Explain browser storage and OS sharing behaviour honestly.
- Browser extensions, device backups, and third-party share targets are outside TASVEER's control.

## 7. Performance
Lazy-load template previews; use responsive previews; render full resolution on export; feature-detect OffscreenCanvas/Worker with fallback; avoid unnecessary large buffer copies; show progress for expensive exports; test mid-range Android and low-memory devices.

## 8. Visual identity
Brand: TASVEER. Parent: ANISH ENTERPRISES. Tagline: Har Tasveer Mein Ek Kahani. Direction: elegant editorial design, warm ivory, charcoal, muted plum, restrained accents. System/light/dark themes. Original wordmark and templates. Trademark/domain availability requires separate verification.

## 9. Roadmap
### Phase 0 — Repository foundation
README, MIT licence, blueprint, privacy, contribution and asset-licence docs; issue/PR templates; CI; Pages workflow.

### Phase 1 — Application shell
Responsive landing/studio shell, design tokens, navigation, themes, empty states, PWA manifest and offline shell.

### Phase 2 — Image foundation
Import/decode, crop, rotate, zoom, pan, fit/fill, scene model, preview renderer, file limits and error handling.

### Phase 3 — Creative tools
Frame catalogue, effects, typography, layer controls, undo/redo, reset.

### Phase 4 — Export & local projects
High-resolution export, native share with fallback, versioned local project format, opt-in IndexedDB, self-contained HTML and optional QR configuration.

### Phase 5 — Quality & release
Mobile accessibility/performance, privacy/network audit, browser tests, documentation, screenshots, changelog, release tag, GitHub Pages deployment.

## 10. Definition of done
A release must work without backend/API; import/edit/preview/export locally; transmit no photo/project data; support offline core editing after first load; export on supported mobile/desktop browsers with fallback; make persistence opt-in and deletable; pass accessibility/error/memory tests; have compatible asset licences and current documentation.

## 11. Explicit non-goals
No accounts, hosted galleries, permanent share URLs, cloud storage/sync, payments, premium plans, ads, mandatory AI APIs, or server-side image processing.

**Build philosophy:** ship a dependable local-first editor before adding complexity. Every feature must preserve the free, open-source, backend-free, privacy-first promise.
