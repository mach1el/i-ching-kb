# AVO-FE-3 performance

Lab only, not field Core Web Vitals and not INP. Chromium 160, 4× CPU slowdown, loopback gzip server, no network throttle, 7 runs per build visited round-robin on one machine. Medians. FE-1 is `9f334e959ad9`, FE-2 is `master` at `b51c9fdd4493`.

```bash
cd apps/occult-next
node scripts/benchmark.mjs out.json fe1=<url> fe2=<url> fe3=<url>
```

| Measure | FE-1 | FE-2 | FE-3 |
| --- | ---: | ---: | ---: |
| Homepage LCP, cold (ms) | 316 | 296 | 316 |
| Homepage LCP, warm (ms) | 136 | 152 | 168 |
| CLS | 0.001 | 0.001 | 0.001 |
| Homepage blocking time (ms) | 4 | 2 | 34 |
| Homepage requests | 21 | 25 | 29 |
| Homepage transfer (bytes) | 178 094 | 191 729 | 198 272 |
| Home → chart route (ms) | 220 | 276 | 341 |
| First chart (ms) | 105 | 253 | 174 |
| Regenerate chart (ms) | 16 | 36 | 33 |
| Select palace (ms) | 20 | 22 | 22 |
| Switch theme (ms) | 36 | 47 | 51 |
| First PNG export (ms) | 1 053 | 2 135 | 826 |
| Second PNG export (ms) | 684 | 1 808 | 505 |

Homepage JavaScript is 51.9 KB gzip (budget 150 KB) and CSS 12.4 KB (budget 50 KB); `scripts/bundle-size.mjs` fails CI above either budget.

## What changed and why

- **Export** was slow because the clone copied every computed property of every chart node. Copying only painted properties is pixel-identical to the unfiltered render.
- **First chart** was slow mostly because the first render triggered web-font loading and a second layout. Fonts are now fetched at idle. It is still about 70 ms above FE-1 and **that remainder is not fully explained**; preloading every font in an FE-2 experiment did not remove it either.
- **Home → chart route** is about 60 ms above FE-2 because of the route cross-fade. With View Transitions disabled FE-3 measured 267 ms against 261 ms for FE-2. The transition was kept as requested; it is one condition in `AppShell.svelte` to remove.
- **Homepage blocking time** rose because the new header and navigation add one hydration task of about 75 ms at 4× slowdown (135 → 181 DOM nodes). It stays inside the 200 ms target.
- The FE-2 report's homepage LCP regression (340 → 508 ms) did not reproduce on matched hardware.

## Not measured

Lighthouse, INP, field data, frame rate and animation smoothness, and a throttled network.
