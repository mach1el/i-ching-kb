# AVO-FE-3 readiness

## Decision

**Ready for review. Not deployed.** The cutover happens when the pull request is merged. The owner decides that, knowing the open items below: FE-2 recorded "production migration NO-GO", and FE-3 does not close all of its reasons. What changes the risk is that every capability not yet rebuilt stays available in the React application.

## Verified locally

| Check | Result |
| --- | --- |
| Root: typecheck, dead-code audit, API contract, build | pass |
| Root tests | 170 files, 1283 tests pass |
| Backend tests | 60 pass |
| Release gates | Monthly Flow `GO_SHADOW`; Palace Overview infrastructure `PASS`, release `NO_GO` (both as before) |
| SvelteKit: `check`, unit tests, build, size budget | 0 errors, 9 pass, within budget |
| Browser suite, Chromium + Firefox + WebKit, pinned image | 125 pass, 28 skipped (Chromium-only visual tests) |
| Production images together (`scripts/smoke-container.sh`) | 68 assets, 6 browser tests, health check, backend-down 503, streaming and cancellation pass |
| Same images behind the routing configuration | `smoke-site.mjs` and browser tests pass |
| Rollback rehearsal | old → new → old, MongoDB data kept |
| `actionlint` on the workflow | clean |

The GitHub Actions run on the pull request is recorded in its checks. The `preflight`, `release`, `verify` and `rollback` jobs run only on `master`, so they have **never executed**.

## Screenshots

The visual regression baselines in `apps/occult-next/tests/e2e/visual.pw.ts-snapshots/` are the review images: home, library, workspace and drawer, mobile / tablet / desktop, dark and light.

## Dependencies and security

| Scope | Before | After |
| --- | --- | --- |
| Root, production dependencies | 0 findings | 0 |
| Root, including build tooling | 10 (3 moderate, 7 high) | 0 |
| `apps/occult-next` | 0 | 0 |
| Backend (`pip-audit`) | 0 known | 0 known |

The FE-2 note of "10 findings in the production tree" was the full tree; all were build tooling. Fixed by `vite` 8.4.2, `vitest` 4.1.12 and a non-forced `npm audit fix`. CI now fails on a critical advisory in production dependencies. Base images were not scanned.

## FE-2 gaps

| FE-2 item | State after FE-3 |
| --- | --- |
| Reusable component library and showcase | **Open.** Navigation, drawer, page header and error page added; no form, menu or feedback library. |
| Full temporal and relationship presentation; complete chart contract; equivalence suite | **Open.** Both frontends call the same engines; the full presentation is the React one. |
| Stable visual regression baselines | **Partly closed.** 20 shell and workspace baselines, Chromium only. |
| Responsive matrix, keyboard focus, zoom | **Closed** in emulation. |
| Screen reader, physical device, iOS, full WCAG 2.2 | **Open.** Axe passing is not conformance. |
| Export testing for every viewport and input | **Partly closed.** Pixel equivalence for 2 schools × 2 themes × 3 browsers. |
| Chart and export latency | **Export closed**; first chart improved, about 70 ms above FE-1 unexplained. |
| Lighthouse, INP, frame timing | **Open.** |
| Motion JS and LayerChart / D3 evaluation | **Open.** Neither added. |
| Streaming transport | **Verified through the proxy**; SvelteKit has no AI client yet. |
| CI results and live backend proxy | **Closed locally**; hosted run on the pull request. |
| Expert domain review; analysis calibration | **Open.** Gates unchanged. |

## Known limitations

- The new workspace is not at parity; the full application is one link away and needs the birth data typed again.
- Legacy pages are dark only.
- The pushed images are rebuilt by the shared release workflow, not the ones tested.
- Rollback and release have not run for real; the first merge is the first execution.
- A deploy restarts all containers.

## Before merging

1. Read the checks on the pull request.
2. Confirm production still runs `dd17208`, or set `PRODUCTION_BASELINE_SHA`.
3. Merge when a short interruption is acceptable, and watch the run through `verify`.
4. Open `https://fate.apexvoid.net` on a real phone.

## Recommended for AVO-FE-4

Rebuild the analysis surfaces (Cung tổng quan, lục trục năm) in the workspace and carry the birth profile across, so the legacy link stops being needed for them. In parallel: a screen-reader and device pass, and a pre-publish hook in `action-library` so the tested images are the published ones.
