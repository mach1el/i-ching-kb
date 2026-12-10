# AVO-1 project baseline requalification

Baseline: `b2bba88cba6ce18eec4f2d75084f7ab2a9ae3259` (master, PR #268 merged). The final commit identity is the PR head. App package: 2.0.0; no version bump.

## Engineering and CI

- `npm ci`, dead-code audit, typecheck, build and frontend tests passed (166 files, 1,239 tests). Local Node 26.14.0; workflow Node 22. Backend requirements are unpinned lower bounds; local environment Python 3.14 differs from CI Python 3.12.
- `npm run api:check` passed for committed OpenAPI and generated TypeScript. The workflow now installs Python dependencies first and runs the check; clean-tree verification follows backend tests. PR and push path filters include research, tests and public assets; validation-only changes skip deployment. Existing release workflow reference remains pinned. The updated GitHub workflow has not yet run.
- Monthly gate passed with GO_SHADOW. Palace gate infrastructure passed; calibration, shadow and production decisions remain NO_GO. Review validation and Annual Axes V0.12/V0.13 lineage validations passed; V0.13 coverage still requires a fresh audit.
- Major Fortune replay in a detached temporary worktree returned `MFV1_REQUIRES_PROVENANCE_REBUILD` for the historical readiness generator and `MFV1_AUTHORITY_FOUNDATION_REBUILT` for the subsequent authority foundation. The latter resolved 11,880 evidence items with zero unclassified. Research generation success is not release approval.
- Backend requirements installation succeeded in the existing Python 3.14 virtual environment; backend unittest passed (60 tests). The sandboxed attempt hung and was interrupted; the unsandboxed rerun completed with exit 0.

## Production and security

On 2026-12-10, HTTPS homepage and `/tu-vi` returned 200 and `/health` returned `ok: true`; the health response reports `gemini-3.6-flash`. `/api/openapi.json` returned 404, which alone does not establish whether application API routes work. This does not establish deployed commit identity or provider compatibility. Production streaming, provider configuration, rate limits, ingress protections and browser favicon are NOT_VERIFIED.

Local source uses configurable CORS, a process-local interpretation rate limiter, and a debug endpoint registered only when debug is enabled. Interpretation may persist observations and reported event notes associated with a deterministic hash derived from birth-chart attributes. That hash is pseudonymous and should not be treated as proof of anonymity. Actual production configuration, access controls, request-size limits and persistence are NOT_VERIFIED. No live AI request was sent.

`npm audit` reported 10 dependency findings: 3 moderate and 7 high, involving development tooling and transitive packages including Vitest, Vite, undici, js-yaml, brace-expansion, source-map-js, zod and smol-toml. `npm audit --omit=dev` reported zero. Advisory presence is confirmed; exploitability depends on usage and is not established. No forced upgrade was applied. Python dependency and container vulnerability scanning: NOT_VERIFIED; review unpinned backend requirements separately.

## Lifecycle

Use runtime contracts and version constants as authority, with `docs/architecture/` and research decisions for lineage. Palace Overview scoring is frozen V1.2 experimental and lacks human benchmark data. Major Fortune production remains V0.5.5; V1 RC1 is research-only. Annual Axes Nam Phái is V0.11, V0.12 is an immutable control and V0.13 requires a fresh coverage audit; Trung Châu is V0.2. Monthly Flow Nam Phái is V0.3 and V1 is gated; Trung Châu production is unavailable. AI narrative supports Nam Phái; Trung Châu requires its own verified knowledge pack.

## Favicon and regression boundary

The local vector master generates SVG, 16/32/48 ICO, 32 PNG and 180 touch icon assets. Vite build contains all assets; Dockerfile copies `public/`. Local container testing returned SVG MIME `image/svg+xml`, a 200 SPA deep link, and 404 for a missing favicon. Headless desktop and mobile viewport screenshots were captured; they do not show browser chrome. Browser tab appearance and touch-icon preview remain NOT_VERIFIED.

No calculation, school policy, released scoring, immutable control or golden fixture is intentionally changed. Frontend tests passed; a separate numerical comparison beyond existing golden tests remains pending final review. Historical research outputs were generated only in a detached temporary worktree.

## AVO-2 backlog

All obligations remain OPEN: OBL-MFV1-001 principal-star doctrine; 002 auxiliary-star doctrine; 003 malefic semantics; 004 Vô Chính Diệu; 005 school-specific Tứ Hóa; 006 structural interactions. Acquire primary sources with exact locators, separately identify school-specific reproductions, secondary commentary and engineering references, and adjudicate claim and school scope before considering numeric authority or admission. No source was newly verified in AVO-1.

Priorities: complete environment-dependent checks and browser evidence; assess advisory exposure and narrow upgrades separately; inspect production privacy, ingress, provider and request limits; obtain expert benchmark data; then pursue AVO-2 source verification without changing the RC1 identity.
