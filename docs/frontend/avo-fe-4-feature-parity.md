# AVO-FE-4 feature inventory (work in progress)

Baseline: `5a9655547c38513591544984daf639c8bddbf0aa`, FE-3 plus WebKit PNG fix. This inventory describes the implementation on this branch; FE-4 is **not complete** and the legacy workspace remains necessary.

| Capability | Status | Remaining work / destination |
| --- | --- | --- |
| Birth inputs, two schools, flow base | Partially migrated | Native date and branch inputs, timezone and annual year; inline errors, reset, optional context and advanced grouping remain. |
| Separate draft and generated chart | Migrated | Memory-only snapshot and school; explicit recalculation; no profile in URL or persistent browser storage. |
| Traditional chart and mobile reading | Partially migrated | Existing twelve-cell layout and mobile reading; central metadata and temporal labels added. Complete star hierarchy, all source facts and equivalence remain required in FE-4. |
| Inspector | Partially migrated | Existing responsive panel/drawer, star elements, age and Phi facts; relationship interaction, complete classifications and explanations remain. |
| Tam phương tứ chính | Partially migrated | Existing static-frame identities produce highlights and text. No SVG lines or interaction parity yet. |
| Tứ Hóa / Phi Hóa | Partially migrated | Visibility controls and inspector facts only. Complete natal/annual/major sources and selectable source/target flows remain required. |
| Annual year | Partially migrated | Previous/next/direct year use existing recalculation, invalidate analysis, and preserve unrelated draft fields. Dedicated layer and temporal selection remain. |
| Đại Vận / Lưu Nguyệt facts | Partially migrated | Some existing palace annotations displayed; timeline and lunar month placement still required for FE-4. Scoring visualizations remain FE-5 and release-gated. |
| Palace Overview | Partially migrated | Existing gated structural results as an accessible list and selected drivers; radar/equivalent detail and full explanation parity remain. Experimental, uncalibrated; no production promotion. |
| Annual Axes | Partially migrated | Gated six-axis list with scores, bands and partial/unavailable statuses; explanation and detailed visual parity remain. |
| PNG, TXT and clipboard | Partially migrated | Existing PNG fidelity retained, TXT/clipboard use generated input. Full presentation parity and dedicated snapshot consistency coverage remain. |
| Dark, Light, System, shell, navigation | Already migrated | Existing browser coverage retained; expanded FE-4 manual accessibility and responsive matrix still needed. |
| Full Đại Vận, Lưu Nguyệt, AI and other interpretations | Retained through legacy compatibility | `/legacy/tu-vi` requires explicit re-entry. Scoring migration is FE-5 or later and must honor gates; future modules per FE-8. |
| Research candidates and calibrated predictions | Unavailable under existing release policy | No candidate selector or production promotion. Palace Overview release gate remains NO-GO. |

The existing React workspace was reviewed against `ChartPage`, `CompactChart`, `MobileChart`, Palace Overview and Annual Axes. This is a functional inventory, not an assertion of visual or semantic parity. The full feature architecture extraction, all required equivalence fixtures, interactive temporal foundations, complete transformation controls, visual/a11y evidence and release-image smoke remain outstanding. Preserve all golden and research boundaries while completing them.
