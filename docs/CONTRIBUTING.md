# Contributing to TASVEER

Thank you for helping improve **TASVEER** (*Har Tasveer Mein Ek Kahani.*).

## Core rules
Every pull request must preserve TASVEER's non-negotiable promises:
1. **Free & open source forever** (MIT License).
2. **Zero backend** — no API routes, databases, cloud storage, or server-side image processing.
3. **Privacy-first** — never upload photos, thumbnails, filenames, EXIF, or user text; no analytics, tracking, ads, or remote font requests.
4. **Offline-capable** — core studio features must work offline once cached by `public/sw.js`.
5. **Accessible & responsive** — support keyboard navigation, reduced motion, dark/light themes, and narrow mobile screens.

## Local development
```bash
npm install
npm run dev
```

## Verification before opening a PR
```bash
npm test
npm run build
```

Both commands run automatically in `.github/workflows/deploy.yml`.

## Adding assets or fonts
- Document provenance and licences in [ASSET-LICENCES.md](ASSET-LICENCES.md).
- Do not introduce external CDN URLs or remote webfont requests.
- Prefer procedural Canvas 2D vectors and local system font stacks.
