import { describe, expect, it } from "vitest";
import pack from "../../../knowledge/major-fortune-scoring/v1-doctrine-v0.2/sources.json";
import { resolveConditionalClaim } from "../doctrine";

const source = { id: "s", verification: "VERIFIED_PRIMARY" };
const claim = { sourceId: "s", schoolScope: "trung-chau", temporalScope: "dai-van", requiredFacts: ["local:Kình Dương", "local:Hỏa Tinh"], exceptionFacts: ["exception"], numericDelta: null };
const context = { school: "trung-chau", temporalScope: "dai-van", facts: { "local:Kình Dương": true, "local:Hỏa Tinh": true, exception: false }, contradictory: false };

describe("conditional research adjudication", () => {
  it("checks all members at the stated role, and distinguishes false from unknown", () => {
    expect(resolveConditionalClaim(claim, source, context)).toBe("ADMITTED");
    expect(resolveConditionalClaim(claim, source, { ...context, facts: { "local:Kình Dương": true, "opposite:Hỏa Tinh": true, exception: false } })).toBe("CONDITIONS_UNRESOLVED");
    expect(resolveConditionalClaim(claim, source, { ...context, facts: { ...context.facts, "local:Hỏa Tinh": false } })).toBe("CONDITION_FALSE");
    expect(resolveConditionalClaim(claim, source, { ...context, facts: { ...context.facts, exception: true } })).toBe("EXCEPTION_APPLIES");
  });
  it("rejects unsupported authority, temporal transfer, school and contradiction", () => {
    expect(resolveConditionalClaim(claim, { ...source, verification: "UNVERIFIED" }, context)).toBe("UNVERIFIED_SOURCE");
    expect(resolveConditionalClaim({ ...claim, schoolScope: "unknown" }, source, context)).toBe("SCHOOL_MISMATCH");
    expect(resolveConditionalClaim(claim, source, { ...context, school: "nam-phai" })).toBe("SCHOOL_MISMATCH");
    expect(resolveConditionalClaim({ ...claim, temporalScope: "natal" }, source, context)).toBe("TEMPORAL_MISMATCH");
    expect(resolveConditionalClaim(claim, source, { ...context, contradictory: true })).toBe("CONTRADICTORY_EVIDENCE");
  });
  it("keeps sources referentially traceable and claims non-numeric and context only", () => {
    expect(new Set(pack.sources.map((s) => s.id)).size).toBe(pack.sources.length);
    for (const item of pack.claims) {
      expect(pack.sources.some((s) => s.id === item.sourceId && s.url.startsWith("https://"))).toBe(true);
      expect(item.locator.length).toBeGreaterThan(0);
      expect(item.numericDelta).toBeNull();
      expect(item.verification).toBe("CONTEXT_ONLY");
    }
  });
});

