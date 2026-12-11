# AVO-FE-2 readiness

## Decision

**FE-2 incomplete; production migration NO-GO.** This branch establishes useful foundations and closes several FE-1 defects, but mandatory FE-2 scope remains unverified or unimplemented. A completed foundation phase would not itself authorize production migration.

## Verified so far

- `3.0.0-alpha.2` is synchronized between the prototype package and lockfile; production package version is untouched.
- Existing production checks: typecheck, dead-code audit, build, 169 frontend files / 1,249 tests, API contract check and 60 backend tests pass. Monthly Flow gate reports GO_SHADOW. Palace Overview infrastructure passes while calibration, shadow and production remain NO_GO.
- Prototype `svelte-check` reports zero errors and warnings; nine unit tests pass. The SvelteKit alias and TypeScript path warnings were removed while retaining the domain alias in Vite and TypeScript.
- A clean install in the isolated browser container reports zero npm audit findings. The separately installed root production dependency tree reports 10 findings; this phase does not change it.
- Chromium, Firefox and WebKit ran in the official Playwright container because the Arch host lacks WebKit system libraries. The final suite passed 33 tests (11 per engine). It checked real chart generation, school switching, system and explicit appearance, inaccessible storage, selected state, dialog, axe smoke, and populated light/dark exports from reading mode. Selected review images are in `avo-fe-2-evidence/`; browser emulation is not physical-device testing.
- A Chromium matrix captured ten requested viewport sizes in both themes; all had 12 palace buttons and no page-level horizontal overflow. This is not complete visual regression coverage. Light/dark export images were manually inspected for legible sample Vietnamese and supported Chinese characters, geometry and visible colored content.
- The separate prototype image builds and serves `/`, `/tu-vi`, `/appearance.js`, the subset font and favicon; `/tu-vi/` redirects and unknown routes, including `/design-system`, return 404. Live backend proxy behavior remains untested.

## CI follow-up

The first PR workflow failed two Chromium axe checks during theme changes. A repeated-switch diagnostic reproduced a 3.11:1 transient button contrast while text and background colors animated. Color transitions were removed; border and transform motion remain. The browser suite now repeats immediate theme-switch scans and includes violation details in failures. The next GitHub Actions run must confirm the fix on the hosted runner.

## Remaining mandatory FE-2 work

- A complete reusable component library and showcase for forms, menus, overlays, feedback, chart states and motion; the current showcase and upstream Button are an initial subset.
- Full presentation of temporal and relationship information, a complete chart contract and a systematic production-presentation equivalence suite for boundary cases, schools and years. Phi Hóa facts and release-gated status are now retained, but this is not a complete chart migration.
- Stable, committed visual regression baselines across all specified states, full cross-browser responsive matrix, broader keyboard focus and browser zoom tests, manual screen-reader testing, physical-device and iOS testing, and comprehensive WCAG 2.2 assessment. Axe smoke results do not establish conformance.
- Export testing for every viewport and input shape, both modes and both themes in all browsers, with systematic glyph, color and clipping inspection. The current tests verify both themes in reading and overview modes across three browser engines, with meaningful pixel variation; they do not prove every output.
- Complete performance metrics: Lighthouse, TBT, INP field data, long tasks, frame timing, warm measurements, dialog and selection timing across broader cases, and rigorous comparison under controlled hardware. The first interaction benchmark found slower FE-2 chart and export times; see performance report for exact measurements and the limits of comparison.
- A genuine, measured Motion JS / native comparison and the deferred LayerChart / D3 evaluation. Streaming transport compatibility is still open.
- GitHub Actions workflow results, complete visual artifact review, and real backend proxy validation. Existing production deployment remains untouched.

## FE-3 recommendation

Complete the adaptive shell and navigation while preserving this separate worktree and existing production router. First close the component, chart presentation, accessibility and visual regression gaps above, and investigate chart/export latency with controlled measurements. Do not advance the v3 migration gate until those results and expert domain review are available.
