import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { enumerateObservations, loadFullCorpus } from "../lib/ziwei/analysis/research/major-fortune-v1-readiness/corpus";
import { analyzeMajorFortuneV1 } from "../lib/ziwei/analysis/modules/major-fortune/engine-v1/analyze";
import { buildMajorFortuneV1Frame } from "../lib/ziwei/analysis/modules/major-fortune/engine-v1/frame/build-frame";

const malefics = ["Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"];
const supports = ["Tả Phụ", "Tả Phù", "Hữu Bật", "Thiên Khôi", "Thiên Việt", "Văn Xương", "Văn Khúc", "Lộc Tồn", "Thiên Mã"];
const corpus = loadFullCorpus();
const observations = enumerateObservations(corpus);
const families: Record<string, number> = {};
const physical: Record<string, number> = Object.fromEntries(malefics.map((name) => [name, 0]));
const emitted: Record<string, number> = Object.fromEntries(malefics.map((name) => [name, 0]));
const schools: Record<string, { observations: number; vcd: number; oppositePrincipal: number; localMalefic: number; localSupport: number; voidMarker: number; trinePrincipal: number }> = {};
for (const o of observations) {
  const active = o.chart.palaces.find((p) => p.index === o.cycle.activePalaceIndex)!;
  const frame = buildMajorFortuneV1Frame(o.chart, { school: o.school, cycleIndex: o.cycle.cycleIndex, startAge: o.cycle.startAge, endAge: o.cycle.endAge, activePalace: active, chart: o.chart });
  const result = analyzeMajorFortuneV1(o.chart, { school: o.school, cycleOverride: o.cycle });
  if (!result) throw new Error("Missing result");
  const row = schools[o.school] ??= { observations: 0, vcd: 0, oppositePrincipal: 0, localMalefic: 0, localSupport: 0, voidMarker: 0, trinePrincipal: 0 };
  row.observations++;
  for (const node of [frame.focusNode, frame.oppositeNode, frame.trine1Node, frame.trine2Node]) {
    const palace = o.chart.palaces.find((p) => p.index === node.palaceIndex)!;
    for (const star of palace.stars ?? []) if (Object.hasOwn(physical, star.name)) physical[star.name]!++;
  }
  for (const item of result.evidence.admitted) {
    families[item.category] = (families[item.category] ?? 0) + 1;
    if (item.category === "malefic-pressure" && "starName" in item.fact && Object.hasOwn(emitted, item.fact.starName)) emitted[item.fact.starName]!++;
  }
  if (frame.focusNode.isVCD) {
    row.vcd++;
    if (frame.oppositeNode.principalStars.length) row.oppositePrincipal++;
    if ((active.stars ?? []).some((s) => malefics.includes(s.name))) row.localMalefic++;
    if ((active.stars ?? []).some((s) => supports.includes(s.name))) row.localSupport++;
    if ((o.chart.voidMarkers ?? []).some((marker) => ["Tuần", "Triệt"].includes(marker.type) && marker.branches.includes(active.branch))) row.voidMarker++;
    if (frame.trine1Node.principalStars.length || frame.trine2Node.principalStars.length) row.trinePrincipal++;
  }
}
const output = { schemaVersion: "0.2.0", casesBySchool: { "nam-phai": corpus.filter((c) => c.school === "nam-phai").length, "trung-chau": corpus.filter((c) => c.school === "trung-chau").length }, observations: observations.length, emittedEvidenceByFamily: families, physicalMaleficOccurrencesByStar: physical, emittedMaleficOccurrencesByStar: emitted, vcdBySchool: schools, denominators: { physical: "star occurrences across the four physical palaces in each observation; repeat observations count again", emitted: "RC1 admitted evidence occurrences across observations", vcd: "observations per school; subcounts are VCD observations with at least one named feature, and may overlap" }, verifiedDoctrineClaims: 0, note: "Documentary observations have unknown school and unverified source edition. No assertion of predictive accuracy or quantitative authority." };
const path = resolve(process.argv[2] ?? "research/major-fortune/v1-doctrine-v0.2", "corpus-coverage.json");
mkdirSync(resolve(path, ".."), { recursive: true });
writeFileSync(path, JSON.stringify(output, null, 2) + "\n");
console.log(JSON.stringify(output, null, 2));
