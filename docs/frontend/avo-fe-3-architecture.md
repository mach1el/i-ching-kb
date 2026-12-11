# AVO-FE-3 architecture

Baseline: `master` at `b51c9fdd4493da24953a5e0c366b346ac8a5446b`. SvelteKit version `3.0.0-alpha.3`.

## One image, two applications

`deploy/frontend.Dockerfile` builds both frontends and serves them from one Nginx container. Image name, container name, port 80, network, compose template, Ansible project key, MongoDB volume and TLS termination are unchanged.

| Path in the image | Built from | Serves |
| --- | --- | --- |
| `/usr/share/nginx/html/` | `apps/occult-next` (SvelteKit, static) | the default application |
| `/usr/share/nginx/html/legacy/` | `src/` (React, `vite build --base=/legacy/`) | everything not yet migrated |

The two keep separate lockfiles and `npm ci` installs. SvelteKit imports the shared domain modules from `src/` as before. The runtime stage holds no Node and no source. The image carries OCI version and revision labels, a `/healthz` health check, and `/version.json` (`frontend`, `version`, `revision`, `created`), which the pipeline reads to know what production serves. It runs read-only with the deployment's two tmpfs mounts.

The two applications never share a DOM. Crossing between them is a normal document load; there is no iframe.

## Application shell

`apps/occult-next/src/lib/components/layout/`:

| Component | Role |
| --- | --- |
| `AppShell` | skip link, route progress, view transitions, header, footer, bottom navigation |
| `AppHeader` | brand, desktop navigation, appearance selector, drawer trigger |
| `DesktopNavigation`, `MobileNavigation`, `NavigationDrawer` | the three presentations of one registry |
| `PageHeader`, `AppFooter` | page title and actions; frontend version |

`src/lib/navigation/registry.ts` is the only list of destinations. Each entry records who serves it (`svelte` or `legacy`), and legacy links are rendered as external document links so the client router and the prerender crawler leave them alone. Shell styles are in `src/styles/shell.css`, on the existing Celestial Atelier tokens.

## Appearance

Dark, light and system keep the FE-2 mechanism: `appearance.js` sets the theme before first paint, the choice persists in `occult-next.theme`, OS and cross-tab changes propagate, and `color-scheme` and `theme-color` follow. Foreground and background colours are still not animated (the contrast regression fixed in PR #274).

The legacy React application is dark-only. It does not read or write the SvelteKit key, so neither overrides the other. A light-mode visitor who opens a legacy page will see it dark.

## State

A generated chart is kept in memory while the visitor moves between SvelteKit routes, and restored on return. Nothing about a birth profile is written to browser storage. Leaving for a legacy page is a full document load, so that state is lost and the full Tử Vi application asks for the birth data again.

## PNG export

The export still renders the dedicated non-interactive chart. It now copies only painted CSS properties into the clone (`src/lib/export/chart-png.ts`) rather than every computed property. `tests/e2e/export.pw.ts` compares the result pixel by pixel with an unfiltered render for both schools and both themes in three browsers.

## Domain

No calculation engine, knowledge base, backend, API contract or golden snapshot changed. `git diff origin/master -- src/lib src/types src/generated backend tests/golden tests/contracts` is empty.
