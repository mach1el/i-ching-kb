# AVO-FE-1 performance: preliminary lab measurements

Baseline `dd172089b3e1e3008c36838b945075a58f9b2ebf`; prototype working-tree build based on that commit, measured 2026-12-11. Both served by local Python static servers, Chromium 159.0.8154.6, 390×844, 4× CPU throttling, no network throttling. Five new browser contexts per homepage, with `networkidle` plus one second. Raw runs are in [avo-fe-1-benchmark.raw.json](avo-fe-1-benchmark.raw.json); the script is `apps/occult-next/scripts/benchmark.mjs`. The two pages differ in features and payload; these results do not establish a framework advantage. Python served uncompressed content, so transfer sizes are not production gzip/Brotli estimates.

| Lab metric | React median | Prototype median | Note |
| --- | ---: | ---: | --- |
| Homepage LCP | 572 ms | 500 ms | Five cold local runs; not field data |
| CLS | 0.00025 | 0.00053 | Lab only |
| Resource requests | 5 | 22 | Prototype includes locally hosted fonts |
| Resource transfer | 369,862 B | 267,765 B | Uncompressed local server, excludes HTML navigation |
| Homepage CSS gzip | 8.73 kB | 9.97 kB | Build output |
| Homepage initial JS gzip | N/A | N/A | Full dependency graph not yet measured |
| INP, TBT, Lighthouse, warm runs | N/A | N/A | Not measured |
| Chart, school switch and export latency | N/A | N/A | Not measured |

The React initial JS output chunk was 64.86 kB gzip and lazy chart chunk 175.36 kB gzip; these are individual chunks, not total flow payloads. The prototype build splits route/runtime chunks and must be assessed by a network flow rather than summing arbitrary files. No production INP, p75, memory, FPS or real-user result is implied. Complete matched cold/warm five-run chart and Lighthouse measurements are still required before deciding on migration.

The prototype-only container built successfully. Its static Nginx check returned 200 for `/`, `/tu-vi` and `/favicon.svg`, 308 for `/tu-vi/`, and 404 for a missing route; the API proxy was not exercised against a running backend.
