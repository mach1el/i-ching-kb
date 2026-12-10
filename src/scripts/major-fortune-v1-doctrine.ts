import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { analyzeMajorFortuneV1 } from "../lib/ziwei/analysis/modules/major-fortune/engine-v1/analyze";
import { enumerateObservations, loadFullCorpus } from "../lib/ziwei/analysis/research/major-fortune-v1-readiness/corpus";
import { classifyClaim, getDoctrinePack, validatePack } from "../lib/ziwei/analysis/research/major-fortune-v1-doctrine/doctrine";

const pack = getDoctrinePack();
const issues = validatePack(pack);
if (issues.length) throw new Error(issues.join("\n"));
const corpus = loadFullCorpus();
const observations = enumerateObservations(corpus);
const counts: Record<string, number> = {};
const schoolCounts: Record<string, Record<string, number>> = {};
const names: Record<string, number> = {};
let evidenceWithDocumentaryLead = 0;
const rejectionReasons: Record<string, number> = {};
for (const observation of observations) {
  const result = analyzeMajorFortuneV1(observation.chart, { school: observation.school, cycleOverride: observation.cycle });
  if (!result) throw new Error("Missing candidate result");
  for (const evidence of result.evidence.admitted) {
    counts[evidence.category] = (counts[evidence.category] ?? 0) + 1;
    schoolCounts[observation.school] ??= {};
    const schoolCount = schoolCounts[observation.school]!;
    schoolCount[evidence.category] = (schoolCount[evidence.category] ?? 0) + 1;
    if ("starName" in evidence.fact) names[evidence.fact.starName] = (names[evidence.fact.starName] ?? 0) + 1;
    const starName = "starName" in evidence.fact ? evidence.fact.starName : "";
    const leads = pack.claims.filter((claim) =>
      (claim.id === "MF2A-TANBIEN-PERIOD-CONTEXT" && evidence.category === "principal-star" && evidence.frameRole === "focus") ||
      (claim.id === "MF2A-QS1-TUVI-PERIOD" && evidence.category === "principal-star" && starName === "Tử Vi") ||
      (claim.id === "MF2A-QS1-THIENCO-PERIOD" && evidence.category === "principal-star" && starName === "Thiên Cơ") ||
      (claim.id === "MF2A-QS3-DIGNITY-COMPOSITE" && evidence.category === "principal-star") ||
      (claim.id === "MF2A-QS3-ASSISTANTS-COMPOSITE" && evidence.category === "auxiliary-support" && ["Tả Phụ", "Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc"].includes(starName)) ||
      (claim.id === "MF2A-QS1-HORSE-CONDITIONAL" && evidence.category === "auxiliary-support" && starName === "Thiên Mã"),
    );
    if (leads.length) evidenceWithDocumentaryLead++;
    for (const claim of leads) {
      const reason = classifyClaim(claim, pack.sources.find((source) => source.id === claim.sourceId), evidence.school, evidence.temporalScope);
      rejectionReasons[reason] = (rejectionReasons[reason] ?? 0) + 1;
    }
  }
}
const output = {
  schemaVersion: "0.1.0",
  candidate: "major-fortune-engine-v1@1.0.0-rc.1",
  corpusCases: { "nam-phai": corpus.filter((c) => c.school === "nam-phai").length, "trung-chau": corpus.filter((c) => c.school === "trung-chau").length },
  observations: observations.length,
  emittedEvidenceByFamily: counts,
  emittedEvidenceBySchoolAndFamily: schoolCounts,
  emittedEvidenceByStar: Object.fromEntries(Object.entries(names).sort(([a], [b]) => a.localeCompare(b, "en"))),
  documentaryClaims: pack.claims.length,
  evidenceWithDocumentaryLead,
  leadAdmissionRejections: rejectionReasons,
  admittedDoctrineEvidence: rejectionReasons["ADMITTED"] ?? 0,
  admissionExplanation: "No source is edition-authenticated or assigned an independently verified school; all claims are context only. Conditions are not implemented.",
  denominator: "Emitted evidence occurrences across all corpus observations; not physical-star coverage or empirical accuracy.",
  decision: "MFV1_PRINCIPAL_AUXILIARY_DOCTRINE_PARTIAL",
};
const out = resolve(process.argv[2] ?? "research/major-fortune/v1-doctrine-v0.1", "corpus-coverage.json");
mkdirSync(resolve(out, ".."), { recursive: true });
writeFileSync(out, JSON.stringify(output, null, 2) + "\n");
console.log(JSON.stringify(output, null, 2));
