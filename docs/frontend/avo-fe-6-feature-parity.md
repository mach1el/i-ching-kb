# AVO-FE-6 feature inventory

| Capability | Native implementation / evidence | Status |
|---|---|---|
| Profile, UTC+7/+8, branch hours, explicit generation | `Profile.svelte`, `calculation.ts`, `tests/bazi.unit.ts`, `tests/e2e/bazi.pw.ts` | Implemented; wider equivalence matrix pending |
| Four pillars, selected-pillar facts, hidden stems, gods, life stages, stars, void | `Pillars.svelte`, browser fixture | Implemented; independent exhaustive comparison pending |
| Element strength and Dụng Thần | `Elements.svelte`, existing engine outputs and reasoning; 0–100% radar and text values | Implemented; independent exhaustive comparison pending |
| Void, Thai Nguyên, Mệnh Cung | supporting section of `+page.svelte` | Implemented; additional parity fixtures pending |
| Luck and annual navigation | `Luck.svelte`, browser pre-cycle and selection checks | Implemented; grouping boundary fixtures pending |
| Copy, TXT, dark/light PNG | `buildBaziText`, `ExportChart.svelte`; `bazi-export.pw.ts` compares decoded output against an unfiltered reference in three engines | Implemented; more independently reviewed output cases pending |
| Privacy and navigation restoration | `memory.ts`, `bazi-accessibility.pw.ts`; no legacy import | Implemented |
| `/bat-tu`, `/bazi`, `/legacy/bat-tu` | nginx, navigation registry, container smoke | See readiness report for actual image result |

Representative synthetic screenshots are in [avo-fe-6-evidence](avo-fe-6-evidence/); regions were captured at 390 and 1440 px in both appearances. Fixed navigation can overlap the top/bottom of a region screenshot. Physical-device and assistive-technology review has not been performed. This inventory is not a claim of complete semantic equivalence.
