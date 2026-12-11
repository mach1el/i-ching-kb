# AVO-FE-2 performance investigation

These are exploratory lab measurements, not field Core Web Vitals or evidence that FE-2 meets the performance gate. They show regressions requiring investigation before migration. FE-1 is the merged prototype at `9f334e959ad94cbc2a1520c88958a536f17e23c0`.

## Cold homepage

Five clean Chromium 159 contexts per build, 390 × 844 viewport, 4× CPU slowdown, no network throttling, served locally by Python. Values are medians; resources are uncompressed transfers. Separate runs and normal machine contention limit comparability.

| Metric | FE-1 | FE-2 |
| --- | ---: | ---: |
| LCP | 340 ms | 508 ms |
| CLS | 0.000531 | 0.000531 |
| Requests | 22 | 26 |
| Resource transfer | 268,150 B | 287,782 B |

The observed LCP increase is 168 ms (49%); five samples are insufficient to establish statistical significance, but this fails the requested no-material-regression confidence threshold. The FE-1 and FE-2 raw samples are in `avo-fe-2-baseline.raw.json` and `avo-fe-2-after.raw.json`. The latter also contains a production React comparison, whose different features prevent direct equivalence.

## Interactions

Five cold contexts per build, Chromium, 1440 × 900, 4× CPU slowdown, no network throttle. `apps/occult-next/scripts/compare-fe1.mjs` measures action to an observable UI result, not INP. Medians in milliseconds:

| Interaction | FE-1 | FE-2 |
| --- | ---: | ---: |
| Generate chart | 318 | 494 |
| Select palace | 89 | 116 |
| Change theme | 78 | 112 |
| Download PNG | 1,545 | 2,739 |

FE-1's export could produce a blank image, whereas FE-2 renders a populated dedicated export, so download timings are not equivalent workloads. See `avo-fe-2-interactions.raw.json` for all runs. Causes remain unproven; repeat on controlled hardware and use traces before optimizing.

## Initial assets

For actually requested initial homepage assets, summed per resource: FE-1 JavaScript 46,941 B gzip / 42,451 B Brotli, CSS 9,905 B gzip / 8,482 B Brotli, six fonts 114,948 raw bytes; FE-2 JavaScript 49,141 B gzip / 44,344 B Brotli, CSS 11,183 B gzip / 9,605 B Brotli, seven fonts 123,912 raw bytes. These are compressed size estimates from the built files, not measured network transfers. Raw inventory: `avo-fe-2-assets.raw.json`. CI's separate bundle report counts all immutable assets and is not the initial route budget.

Lighthouse, TBT, real-user INP, long tasks, frames, warm navigation, and controlled-device measurements were not completed. No claim of performance parity or production readiness is made.
