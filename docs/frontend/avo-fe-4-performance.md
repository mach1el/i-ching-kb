# AVO-FE-4 performance (draft)

Seven alternating samples per build, Chromium 158.0.8127.107, 4× CPU throttling, loopback Vite preview, no network throttling. Base is `5a9655547c38513591544984daf639c8bddbf0aa`; candidate is this working tree. [Raw samples](avo-fe-4-performance.raw.json). These are lab timings, not INP or field Core Web Vitals. Vite preview did not gzip responses; the generic benchmark script's gzip note was corrected in the saved result.

| Median | Base | Candidate |
| --- | ---: | ---: |
| Home LCP | 132 ms | 136 ms |
| Home CLS | 0.002 | 0.002 |
| Home TBT | 0 ms | 0 ms |
| Navigate to chart | 185.8 ms | 177.7 ms |
| Generate chart | 84.7 ms | 89.9 ms |
| Regenerate | 15.7 ms | 15.0 ms |
| Palace selection | 10.1 ms | 10.8 ms |
| Theme switch | 24.7 ms | 26.1 ms |
| First PNG | 683.3 ms | 729.0 ms |
| Warm PNG | 614.8 ms | 497.8 ms |

First generation and first PNG are about 6% and 7% slower in these samples; remeasure in a production-like environment, investigate the additional metadata and annotations, and assess the eventual complete implementation. Neither analysis module nor its visualization is included in these interaction timings. No benefit/cost evidence currently justifies introducing LayerChart, D3 or Motion JS. Real production compression, devices, network conditions and field performance were not measured.
