# AVO-FE-3 navigation and routes

## Route ownership

| Path | Served by | Note |
| --- | --- | --- |
| `/` | SvelteKit | new home |
| `/tu-vi` | SvelteKit | new Tử Vi workspace, partial (see below) |
| `/kinh-dich` | SvelteKit | new library page |
| `/legacy/tu-vi` | React | complete current Tử Vi application |
| `/bat-tu`, `/bazi` | React | until AVO-FE-6 |
| `/kinh-dich/luc-hao-co-ban`, `-nang-cao`, `-dai-thanh` | React | until AVO-FE-7 |
| `/api/*`, `/health` | FastAPI | same origin; unchanged |
| `/api/debug/*` | nobody | 404 at the ingress and in the frontend container |
| `/healthz`, `/version.json` | Nginx | container health and deployed identity |
| `/design-system` | nobody | 404 in production |

The new workspace links to the full application as **Mở bản phân tích đầy đủ** and lists what is only there: Cung tổng quan, lục trục năm, Đại Vận, Lưu Nguyệt, luận giải AI, xuất TXT. The full application links back with **Không gian Tử Vi mới**.

## Redirects (deliberate)

| From | To | Status |
| --- | --- | --- |
| any listed route with a trailing slash | same route without it | 308 |
| `/index.html`, `/legacy`, `/legacy/`, `/legacy/index.html` | `/` | 301 |
| `/tu-vi.html`, `/kinh-dich.html` | without `.html` | 301 |
| `/pages/purple-star/tu-vi-dau-so.html` | `/tu-vi` | 301 |
| `/pages/i-ching/luc-hao-{co-ban,nang-cao}.html` | `/kinh-dich/…` | 301 |
| `/legacy/bat-tu`, `/legacy/bazi`, `/legacy/kinh-dich/…` | canonical route | 301 |

Query strings are preserved.

## Behaviour changes to know about

- Unknown addresses now return **404** with a page, where the React site answered 200 with its home page.
- `/tu-vi` is the new workspace. React-only query parameters on that URL (`?ziwei…` feature flags) are not forwarded; use `/legacy/tu-vi` with the same query.

## Layout by width

| Width | Navigation |
| --- | --- |
| below 768 px | compact header and bottom bar; safe-area padding; page content is padded so the bar covers nothing |
| 768–1023 px | header with a drawer button; the drawer traps and restores focus and closes on navigation |
| 1024 px and up | header navigation; the workspace details panel can be collapsed from 1200 px |

Only one navigation is displayed at a time. Interactive targets are at least 44 px. Route transitions use the View Transition API where available and are skipped under reduced motion.

## Verified

`tests/e2e/shell.pw.ts` (Chromium, Firefox, WebKit) covers widths 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 in dark and light, system mode, history, drawer focus, touch sizing, 200 % zoom (as a 640 × 360 viewport), reduced motion, the 404 page and axe after repeated theme switches. `tests/container/site.pw.ts` covers the crossings between the two applications on the production image.

All of this is browser emulation. No physical phone or tablet and no screen reader was used.
