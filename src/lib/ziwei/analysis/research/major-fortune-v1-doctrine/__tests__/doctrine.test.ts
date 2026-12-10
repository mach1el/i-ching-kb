import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolveHistoricalId } from "../../major-fortune-v1-authority/historical-id-resolution";
import { loadAuthorityPack } from "../../major-fortune-v1-authority";
import { classifyClaim, getDoctrinePack, validatePack } from "../doctrine";

describe("Major Fortune documentary leads", () => {
  it("preserves non-numeric, research-only authority", () => {
    const pack = getDoctrinePack();
    expect(validatePack(pack)).toEqual([]);
    expect(pack.claims.every((claim) => claim.numericDelta === null)).toBe(true);
    expect(pack.claims.every((claim) => classifyClaim(claim, pack.sources.find((source) => source.id === claim.sourceId), "nam-phai", "major-fortune") === "UNVERIFIED_SOURCE")).toBe(true);
  });

  it("rejects duplicate claims, missing locators, dangling sources and conditions", () => {
    const pack = getDoctrinePack();
    pack.claims.push(structuredClone(pack.claims[0]!));
    pack.claims[0]!.sourceId = "missing";
    pack.claims[0]!.locator = "";
    pack.claims[0]!.conditions = [];
    expect(validatePack(pack)).toEqual(expect.arrayContaining([
      "duplicate or missing claim id", "unknown source", "missing claim locator", "missing conditions",
    ]));
  });

  it("never treats an absent source as verified", () => {
    const pack = getDoctrinePack();
    expect(classifyClaim(pack.claims[0]!, undefined, "nam-phai", "major-fortune")).toBe("UNVERIFIED_SOURCE");
  });

  it("rejects cross-school and natal-only claims even with a verified-source control", () => {
    const pack = getDoctrinePack();
    const source = { ...pack.sources.find((item) => item.id === pack.claims[0]!.sourceId)!, verification: "VERIFIED_PRIMARY" };
    const claim = { ...pack.claims[0]!, schoolScope: "trung-chau", temporalScope: "major-fortune" };
    expect(classifyClaim(claim, source, "nam-phai", "major-fortune")).toBe("SCHOOL_MISMATCH");
    expect(classifyClaim({ ...claim, schoolScope: "nam-phai", temporalScope: "natal" }, source, "nam-phai", "major-fortune")).toBe("TEMPORAL_MISMATCH");
    expect(classifyClaim({ ...claim, schoolScope: "nam-phai" }, source, "nam-phai", "major-fortune")).toBe("CONDITIONS_UNRESOLVED");
    expect(classifyClaim({ ...claim, schoolScope: "nam-phai" }, source, "nam-phai", "major-fortune", true)).toBe("CONTRADICTORY_EVIDENCE");
    expect(classifyClaim({ ...claim, schoolScope: "nam-phai", sourceId: "other" }, source, "nam-phai", "major-fortune")).toBe("UNVERIFIED_SOURCE");
  });

  it("keeps deleted source ids quarantined and production entry points isolated", () => {
    expect(resolveHistoricalId(loadAuthorityPack(), "SRC-TVDS-01")?.replacementId).toBeNull();
    for (const path of [
      "src/lib/ziwei/analysis/modules/major-fortune/production.ts",
      "src/lib/ziwei/analysis/modules/major-fortune/timeline.ts",
      "src/lib/ziwei/analysis/modules/major-fortune/shadow.ts",
    ]) {
      expect(readFileSync(path, "utf8")).not.toMatch(/major-fortune-v1-doctrine|v1-doctrine-v0\.1/);
    }
  });
});
