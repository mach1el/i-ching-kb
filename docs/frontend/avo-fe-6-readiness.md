# AVO-FE-6 acceptance evidence and readiness

**Decision: incomplete; draft PR.** Native functionality is implemented and locally exercised, but the full requested independent presentation-equivalence matrix, complete matched performance workload and human accessibility/device review remain outstanding. Local testing is not hosted CI or production deployment. Do not merge as a completed phase until these gaps are closed.

| Acceptance area | Evidence | Decision / remaining evidence |
|---|---|---|
| Functional workspace and native routing | [Inventory](avo-fe-6-feature-parity.md); `tests/e2e/bazi.pw.ts`; `tests/container/site.pw.ts`; production-image smoke | Implemented and exercised; exhaustive independent parity remains |
| Engine, calendar and conventions | [Calendar semantics](avo-fe-6-calendar-semantics.md); root 1,283 tests; native unit tests under three host timezones | No formula changes; independent matrix for all requested boundaries and derived facts remains |
| Four Pillars and inspector | `Pillars.svelte`, native fixture; [desktop/mobile screenshots](avo-fe-6-evidence/) | Interactive; broader semantic equivalence and manual review remain |
| Ngũ Hành and Dụng Thần | `Elements.svelte`, authoritative strength/result, non-clipping 0–100% scale, screenshots | Broader independent evidence and accessibility review remain |
| Supporting facts, luck and annual years | `+page.svelte`, `Luck.svelte`, pre-cycle browser test and screenshot | Grouping and all period boundaries need more independent fixtures |
| Exports | TXT/clipboard snapshot tests; `bazi-export.pw.ts` pixel comparison for dark/light in Chromium, Firefox and WebKit | Pass for tested synthetic chart; additional independent chart/font coverage remains |
| Themes, responsive and accessibility | `bazi-accessibility.pw.ts`: ten widths, dark/light overflow checks, representative Chromium axe at 390/1440; screenshots | Automated checks pass; not a WCAG audit; keyboard/zoom on Bát Tự, physical devices and screen readers require human verification |
| FE-5 regression | Baseline 105 selected cross-browser checks passed; full suite run before final calendar-label fix: 162 passed, 48 configured skips; after fix 21 Bát Tự/export checks and 15 Bát Tự/metadata checks passed across three engines | Previous semantic and accessibility gaps remain; [performance](avo-fe-6-performance.md) tracks measured regressions |
| Performance | [Performance evidence](avo-fe-6-performance.md) | Matched complete workload and unresolved FE-5 regression remain |
| Version, image and route ownership | Local frontend image revision `f87dcde324eed15c734d7ef34f762327e79b9450`, version `3.0.0-alpha.6`; production-image asset, API, seven browser checks, health, failure, streaming and cancellation smoke | Local image pair passed; hosted CI, publishing and actual production deployment not yet verified |
| Release image identity | [Follow-up specification](avo-fe-6-release-image-followup.md) | Tested pair is not guaranteed to be deployed pair; shared infrastructure gap remains |
| Research and API | Root typecheck, dead-code audit, API check, tests and build passed; backend 60 tests passed; release/research gates remain Monthly Flow `GO_SHADOW`, Palace Overview `NO_GO`, Major V1 research | No research promotion or API change |

The production baseline before work was FE-5 revision `ed8e64e448469802cd0c5bc511fb22904adad3de`, with master workflow 48967280896 successful and live revision verified. FE-6 has not been merged or deployed. The final image revision identifies implementation files; later test and documentation commits do not change the image contents.

FE-7 should migrate Kinh Dịch articles, preserve old links and avoid removing the legacy application until remaining parity and accessibility gaps are addressed. Do not widen FE-6 into a Tử Vi research-model rewrite.
