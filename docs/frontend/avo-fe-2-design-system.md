# AVO-FE-2 design and appearance foundation

Baseline: `9f334e959ad94cbc2a1520c88958a536f17e23c0`. Production React remains unchanged. The isolated prototype is `3.0.0-alpha.2`; no production v3 release is implied.

## Architecture and tokens

The former monolithic stylesheet is split into tokens, themes, typography, layout, workspace, responsive and motion modules under `apps/occult-next/src/styles/`; `src/styles.css` is the import entry. CSS custom properties are the runtime authority. Theme-specific Ngũ Hành and Hóa tokens are separate from surface and interaction tokens. `chart.ts` obtains star elements from the selected existing school engine, presentation tier/classification from `star-classification.ts`, and brightness from the existing `correctedBrightness` helper. The chart and inspector share this normalized view; no new star calculations or scoring are introduced. The source's `isBeneficStar` has a default branch and is retained as an existing *presentation* classification, not elevated to astrological doctrine.

The initial semantic palette was checked against both normal and selected chart backgrounds: minimum calculated contrast is 5.43:1 in dark and 4.94:1 in light across the five element and four Hóa candidates. This calculation does not replace a full rendered-state contrast audit. Element names are included in the chart legend, so meaning is not conveyed only by color. Phi Hóa source facts are exposed in the inspector and analysis availability is obtained from the existing production gates. Other temporal and relationship presentation remains incomplete.

Appearance is resolved before paint by `static/appearance.js`; the Svelte selector uses the same browser manager at runtime. System preference changes, storage failures and cross-tab events are handled without rebuilding the chart. Theme color metadata and CSS `color-scheme` follow effective appearance. Explicit user preference retains the existing `occult-next.theme` key.

The Button is adapted from the shadcn-svelte registry `docs/src/lib/registry/ui/button/button.svelte`, upstream revision `7da90a37d6d55912dac175b6eac988e6830f0136`, with project semantic classes and a retained MIT license (`SHADCN-LICENSE.txt`). `tailwind-variants`, `clsx` and `tailwind-merge` are pinned and used for its variant composition. Bits UI continues to provide accessible dialog and tabs. This is a small initial component foundation, not the complete required component inventory. `/design-system` is available in development; its route load rejects normal static production use unless explicitly enabled, and the prototype Nginx static host does not route that path.

## Typography and font provenance

Manrope and Lora remain locally bundled OFL fonts. A self-hosted Noto Serif TC v37 subset was obtained from Google Fonts' `text=` subset endpoint for `天紫微四柱易子丑寅卯辰巳午未申酉戌亥地人命身`; the original OFL license is retained beside the 8,964-byte WOFF2. fontTools 4.61.1 verified all 22 distinct target characters in the subset's cmap. Manrope and Lora Vietnamese, Latin-ext and Latin cmap unions cover the tested Vietnamese diacritic set; the combined subset files are 48,080 and 66,868 bytes respectively. The CSS unicode range limits it to those glyphs; other CJK characters fall back to a system serif and are not claimed as covered. Reproduce the subset with Google Fonts CSS2 `family=Noto Serif TC:wght@400;700` and the above `text`, retrieve the returned WOFF2, then inspect its cmap. Font assets load locally at runtime. A complete inventory of dynamic CJK strings and cross-platform fallback is still required.

## Export and motion

`ExportChart.svelte` renders from the same palace view as the chart, outside the visible viewport, and is mounted only during export. It excludes interactive controls and selection, uses the requested theme independently of the page, waits for fonts and removes its temporary node on completion. `html-to-image` remains in use. Output pixels, colors and browser compatibility require the accompanying tests; a PNG header alone is insufficient.

CSS feedback uses shared durations; the existing Svelte fade handles the profile panel. Reduced motion is respected globally. Motion JS, LayerChart and D3 were not installed or evaluated through the required real interaction; their evaluation remains open. Dialog/drawer motion and a complete component library are not yet delivered.

## FE-1 gap traceability

| FE-1 gap | FE-2 work | Status / future work |
| --- | --- | --- |
| Theme architecture | Shared bootstrap/runtime policy, OS and storage events, metadata | Implemented; full cross-browser state and flash coverage still needed |
| Typography and CJK | Licensed, cmap-verified subset for 22 current characters | Partial; verify dynamic glyphs and fallback |
| Astrology colors | School engine element and production brightness/classification helpers, dual-theme tokens and legend | Partial; more temporal/relationship states and rendered contrast tests |
| Accessible components | Upstream shadcn-svelte Button, Bits UI dialog/tabs, guarded internal showcase | Partial; remaining component inventory and accessibility review |
| Presentation contract | Palace/star view, source facts, position, corrected brightness, school element | Partial; complete temporal markers and relationship presentation |
| Readable chart | Scrollable overview and reading mode; increased text sizes | Partial; device, zoom and full visual regression coverage |
| Export | Independent themed renderer from shared view | Partial until output pixels, both modes and all browsers are verified |
| Cross-browser / visuals | Three Playwright projects and artifact upload | Results and blockers in readiness report |
| Streaming compatibility | No change | Open; future integration phase |
| Motion JS and visualization evaluation | No added library | Open; future phase |

See `avo-fe-2-readiness.md` and `avo-fe-2-performance.md` for validation and decision.
