# FE-5 performance investigation

Seven alternating runs on the verified FE-4 commit `12c07a43373a` and the final FE-5 production build, Chromium 158, 4× CPU throttling, loopback Vite preview, no network throttling. Vite preview served uncompressed resources; gzip sizes below are calculated locally from resources requested by the homepage. These are lab numbers, not field Core Web Vitals or INP. [Core samples](avo-fe-5-comparison.raw.json), [analysis samples and incremental resource requests](avo-fe-5-analysis.raw.json).

| Median | FE-4 | FE-5 |
| --- | ---: | ---: |
| Home LCP | 152 ms | 136 ms |
| Home CLS | 0.002 | 0.002 |
| Home TBT | 0 ms | 0 ms |
| Home JS gzip | 54,019 B | 53,838 B |
| Home CSS gzip | 12,705 B | 13,388 B |
| Navigate to chart | 188.8 ms | 190.8 ms |
| Generate chart | 92.7 ms | 110.0 ms |
| Regenerate | 15.9 ms | 19.0 ms |
| Palace selection | 11.7 ms | 12.2 ms |
| Theme switch | 27.1 ms | 32.1 ms |
| First PNG | 745.0 ms | 781.2 ms |
| Warm PNG | 528.7 ms | 558.1 ms |

Homepage JS/CSS are below 150/50 KB gzip, and measured lab LCP, CLS and homepage TBT are within the requested reference budgets. Initial generation is 18.7% slower, regeneration 19.5%, theme switch 18.5%, and first PNG 4.9% slower in this sample. These comparisons are not field measurements and the added chart fields and controls make the workloads different. A preliminary repeat of selection showed a larger relative difference than the final run; the cause and variability have not been isolated. The complete FE-5 task must profile these changes further before declaring no material unexplained regression.

The analysis benchmark uses a fresh context per run and opens modules in Palace, Annual, Major, Monthly order. Times include browser automation, scrolling, loading, computation and rendering; they do **not** isolate computation time. The visible-result medians (ranges) were: Palace 168.7 ms (152.9–199.9), Annual 179.5 ms (177.4–212.0), Major 129.2 ms (128.0–130.3), Monthly 147.2 ms (131.3–161.0). Major selection was 63.9 ms, monthly selection 62.7 ms, cached Major switch 83.4 ms, and annual-year change 116.8 ms. The raw file lists incremental resource requests for this sequence, not the standalone complete payload of each module: earlier modules can preload shared chunks. More profiling is required for isolated compute, long tasks, cold standalone and warm resource paths, and analysis interaction budgets. No real-device or field performance is claimed.
