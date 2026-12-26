# Asset & Dependency Licences

TASVEER ships original code and procedural Canvas 2D art under the [MIT License](../LICENSE).

## Runtime dependencies
| Package | Purpose | Licence |
| --- | --- | --- |
| `react` / `react-dom` | UI rendering | MIT |
| `lucide-react` | Stroke icon set | ISC |
| `qrcode` | Client-side QR rendering for non-sensitive design recipes | MIT |

## Visual assets & frames
- **`public/icons/tasveer.svg`**: Original vector icon created for TASVEER.
- **Templates, sample preview art, frames, film grain, vignette, and decorative stickers**: Generated procedurally via HTML5 Canvas 2D in `src/canvas/renderComposition.ts` with zero external image assets.

## Typography
- All studio typefaces use privacy-first local system font stacks (`Georgia`, `Palatino Linotype`, `Courier New`, `system-ui`, `Trebuchet MS`, and cursive fallbacks). Zero remote font requests are made at runtime.
- Urdu UI localization is intentionally deferred until RTL shaping and bundled font validation are complete, per [BLUEPRINT.md](BLUEPRINT.md).
