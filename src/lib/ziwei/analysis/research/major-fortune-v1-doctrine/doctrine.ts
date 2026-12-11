import pack from "../../knowledge/major-fortune-scoring/v1-doctrine-v0.1/sources.json";

export type Source = typeof pack.sources[number];
export type Claim = typeof pack.claims[number];
export type DoctrinePack = typeof pack;

// This generation records documentary leads only. Unknown school, uncertain
// edition, unmodelled conditions and group claims cannot authorize evidence.
export function validatePack(data: DoctrinePack): string[] {
  const issues: string[] = [];
  const sources = new Map<string, Source>();
  for (const source of data.sources) {
    if (!source.id || sources.has(source.id)) issues.push("duplicate or missing source id");
    if (!source.url.startsWith("https://") || !source.locator.trim()) issues.push("missing source locator");
    sources.set(source.id, source);
  }
  const ids = new Set<string>();
  for (const claim of data.claims) {
    if (!claim.id || ids.has(claim.id)) issues.push("duplicate or missing claim id");
    ids.add(claim.id);
    if (!sources.has(claim.sourceId)) issues.push("unknown source");
    if (!claim.locator.trim()) issues.push("missing claim locator");
    if (claim.numericDelta !== null) issues.push("numeric authority prohibited");
    if (!claim.conditions.length || claim.conditions.some((condition) => !condition.trim())) issues.push("missing conditions");
  }
  if (data.runtimeAuthority || data.numericAuthority) issues.push("authority flags must remain false");
  return issues;
}

export function getDoctrinePack(): DoctrinePack {
  return structuredClone(pack);
}

export function classifyClaim(claim: Claim, source: Source | undefined, school: string, temporalScope: string, contradictory = false): string {
  if (!source || source.id !== claim.sourceId || source.verification !== "VERIFIED_PRIMARY") return "UNVERIFIED_SOURCE";
  if (claim.schoolScope !== school && claim.schoolScope !== "classical-shared") return "SCHOOL_MISMATCH";
  if (claim.temporalScope !== temporalScope) return "TEMPORAL_MISMATCH";
  if (contradictory) return "CONTRADICTORY_EVIDENCE";
  // No condition interpreter or independent expert review exists in this generation.
  return "CONDITIONS_UNRESOLVED";
}

/** Research-only tri-state condition adjudication. Facts must be supplied by the
 * caller; missing facts never satisfy a condition, including an exception. */
export interface ConditionalResearchClaim {
  sourceId: string;
  schoolScope: string;
  temporalScope: string;
  requiredFacts: string[];
  exceptionFacts: string[];
  numericDelta: null;
}

export function resolveConditionalClaim(
  claim: ConditionalResearchClaim,
  source: { id: string; verification: string },
  context: { school: string; temporalScope: string; facts: Record<string, boolean | undefined>; contradictory: boolean },
): string {
  if (source.id !== claim.sourceId || source.verification !== "VERIFIED_PRIMARY") return "UNVERIFIED_SOURCE";
  if (claim.schoolScope === "unknown" || context.school === "unknown" || (claim.schoolScope !== context.school && claim.schoolScope !== "classical-shared")) return "SCHOOL_MISMATCH";
  if (claim.temporalScope !== context.temporalScope) return "TEMPORAL_MISMATCH";
  if (context.contradictory) return "CONTRADICTORY_EVIDENCE";
  if (claim.requiredFacts.some((key) => context.facts[key] === false)) return "CONDITION_FALSE";
  if (claim.exceptionFacts.some((key) => context.facts[key] === true)) return "EXCEPTION_APPLIES";
  if ([...claim.requiredFacts, ...claim.exceptionFacts].some((key) => context.facts[key] === undefined)) return "CONDITIONS_UNRESOLVED";
  return "ADMITTED";
}
