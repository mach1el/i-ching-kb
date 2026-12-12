# AVO-FE-6 performance evidence

Lab only: local production Nginx images, Chromium, 4× CPU throttle, no network throttle. Seven alternating runs with a fresh context per implementation; no field INP or physical-device claim. [Tử Vi raw samples](avo-fe-6-tuvi-comparison.raw.json), [Bát Tự raw samples](avo-fe-6-bazi-comparison.raw.json), [requested compressed resources](avo-fe-6-payload.raw.json), [isolated domain samples](avo-fe-6-compute.raw.json). The Tử Vi script is `apps/occult-next/scripts/benchmark.mjs`; the Bát Tự script is `scripts/benchmark-bazi.cjs` (set `AVO_CHROME_PATH` and optionally `BENCHMARK_BASE`). The Bát Tự browser script times automation and rendering, not isolated computation. Timings include normal variation and are not statistical guarantees.

## FE-5 carryover

The earlier FE-4→FE-5 measurement showed chart 92.7→110.0 ms and regeneration 15.9→19.0 ms (approximately 19% each). Its exact cause remains unisolated; added UI makes those workloads different. FE-6 does not change Tử Vi calculation formulas; its Monthly Flow change corrects types only. The present matched-image repeat investigates whether FE-6 adds another regression, but does not isolate the earlier change:

| Median | FE-5 | FE-6 |
|---|---:|---:|
| Home LCP / CLS / lab TBT | 140 ms / 0.002 / 0 ms | 140 ms / 0.002 / 0 ms |
| Generate / regenerate chart | 103.2 / 17.3 ms | 108.3 / 18.9 ms |
| Palace selection / theme | 12.8 / 27.7 ms | 15.2 / 29.0 ms |
| First / warm PNG | 800.8 / 542.1 ms | 777.6 / 541.6 ms |

These samples do not establish that either difference is negligible. Profile FE-4 against FE-5 with isolated engine and rendering spans and reproduce across environments before closing the carryover regression.

## Bát Tự

The default synthetic profile is identical. The legacy page generates automatically on initial load; the native page displays a form and generates on an explicit action. Therefore ready times do not represent equivalent work. Each cold-ready time includes the browser's `networkidle` wait; warm is a cached reload, not in-app route navigation.

| Median (range), ms | Legacy React | Native Svelte |
|---|---:|---:|
| Cold route ready | 1,868 (1,836–2,044) | 783 (770–810) |
| Warm reload | 657 (652–683) | 669 (660–689) |
| First explicit generation | automatic during load | 187 (167–193) |
| Regeneration | not measured | 108 (102–115) |
| Pillar / luck / year selection | not measured | 68 / 34 / 15 |
| Theme / TXT / PNG | not measured | 17 / 65 / 311 |

The native run's observer saw 3–5 long tasks across load, generation, interactions and export; legacy saw 1–2 during initial load only. These workloads are unequal and the counts are not a comparison of equivalent work. The source records durations. The shared domain engine was also measured separately in a warm Node process, seven batches of 100 calculations: median approximately 8.35 ms/chart, 0.0068 ms/strength, 0.0011 ms/Dụng Thần. This is not browser timing, not CPU-throttled, and is not a React-versus-Svelte comparison.

Initial requested gzip-encoded JS/CSS bytes from the actual images (including shared chunks; excludes response headers and fonts): home FE-5 60,092/15,365, home FE-6 60,036/15,365, native Bát Tự 106,672/16,454, legacy Bát Tự 119,456/10,156. Homepage stays below the requested 150 KB JS and 50 KB CSS gzip budgets in this sample; home LCP/CLS/TBT medians are below the lab targets. Bát Tự's 13 KB CJK subset is requested separately. These bytes are the initial route workload, not incremental per-feature costs.

Outstanding: matched legacy regeneration, selection, export and warm in-app navigation; browser-isolated computation versus rendering; broader long-task attribution, repeated payload scenarios and real-device review. No claim that all performance acceptance criteria are met.
