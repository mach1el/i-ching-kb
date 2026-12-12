# AVO-FE-4 readiness (draft)

**Not complete; not ready to merge as completed FE-4.** See [the feature inventory](avo-fe-4-feature-parity.md) and [workspace architecture](avo-fe-4-workspace-architecture.md). Draft review can assess the foundations while the remaining mandatory work is implemented.

## Verified locally

- Root typecheck, dead-code audit, API contract check, build and 1,283 unit tests passed; backend virtualenv ran 60 tests successfully. Svelte check, 19 unit tests and production build passed.
- Browser suite: 137 passed across Chromium, Firefox and WebKit; 28 visual tests are intentionally Chromium-only and skipped for the other browsers. Existing tests cover responsive shell widths 320–2560, both appearances, system changes, reduced motion, representative axe scans and PNG fidelity in both schools and appearances. The six changed Chromium workspace snapshots were visually reviewed and updated; thresholds and domain goldens were not weakened.
- Production frontend and backend images built locally, including `npm ci` for both frontends; `scripts/smoke-container.sh` passed routes, assets, health, proxy streaming and cancellation. The image was built from a dirty candidate worktree with a synthetic baseline revision label, so this is not verification of a committed or published image. The optional browser smoke against the container was not run.
- The monthly flow gate reports `GO_SHADOW`, not production promotion. Palace Overview validation reports calibration, shadow and production `NO_GO` owing to insufficient reviewed evidence; no scoring or research gates changed.
- These tests do not establish full chart equivalence, complete WCAG conformance, physical-device/iOS behavior, or every requested FE-4 state at every width. Existing manual and FE-2/FE-3 limitations remain.

## Required before completion

Complete presentation and inspector parity, transformations and selectable Phi relationships, temporal layers and factual Đại Vận/Lưu Nguyệt timelines; finish native analysis detail and explanations; expand equivalence, race, visual, accessibility, device and export tests; refactor orchestration out of the route; and investigate any measured performance regressions. The separate legacy application remains available and requires re-entry. Do not promote experimental models or merge based on this draft.

The deployment workflow was not modified. The FE-3 tested-image versus rebuilt published-image integrity gap requires coordination with the shared release actions. Production has not been deployed by this branch.
