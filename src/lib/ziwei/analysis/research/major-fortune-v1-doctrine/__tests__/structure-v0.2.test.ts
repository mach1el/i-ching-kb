import { describe, expect, it } from "vitest";
import type { ChartData, ChartPalace } from "@/types/chart";
import { buildMajorFortuneV1Frame } from "../../../modules/major-fortune/engine-v1/frame/build-frame";
import { evaluateMajorFortuneV1 } from "../../../modules/major-fortune/engine-v1/scoring/evaluate";

// Synthetic structural contract fixture, not a calculated chart or doctrine outcome.
function fixture() {
  const palaces: ChartPalace[] = Array.from({ length: 12 }, (_, index) => ({ index, branch: String(index), name: `palace-${index}`, stars: [] }));
  palaces[0]!.stars = [{ name: "Kình Dương" }, { name: "Hỏa Tinh" }, { name: "Hữu Bật" }];
  palaces[6]!.stars = [{ name: "Tử Vi", brightness: "Miếu" }, { name: "Đà La" }];
  palaces[4]!.stars = [{ name: "Thiên Cơ" }];
  const chart = { palaces, voidMarkers: [{ type: "Tuần", branches: ["0"] }] } as ChartData;
  return buildMajorFortuneV1Frame(chart, { chart, school: "nam-phai", activePalace: palaces[0]!, cycleIndex: 0, startAge: 1, endAge: 10 });
}

describe("synthetic VCD structure", () => {
  it("preserves local, opposite, trine and dignity facts without relocating stars", () => {
    const frame = fixture();
    expect(frame.focusNode.isVCD).toBe(true);
    expect(frame.focusNode.principalStars).toEqual([]);
    expect(frame.focusNode.auxiliaryStars.map((s) => s.name)).toEqual(["Kình Dương", "Hỏa Tinh", "Hữu Bật"]);
    expect(frame.oppositeNode.principalStars).toEqual([{ name: "Tử Vi", brightness: "Miếu" }]);
    expect(frame.trine1Node.principalStars[0]?.name).toBe("Thiên Cơ");
    expect(frame.context.chart.voidMarkers?.[0]?.branches).toContain(frame.focusNode.branch);
    const evidence = evaluateMajorFortuneV1(frame).evidence.admitted;
    expect(evidence.filter((e) => "starName" in e.fact && e.fact.starName === "Tử Vi")).toHaveLength(1);
    expect(evidence.find((e) => "starName" in e.fact && e.fact.starName === "Tử Vi")).toMatchObject({ frameRole: "opposite", targetPalaceIndex: 6, fact: { dignity: "Miếu" } });
    expect(evidence.filter((e) => e.category === "malefic-pressure").map((e) => e.frameRole)).toEqual(["focus", "focus", "opposite"]);
  });
  it("recognizes a principal focus independently of its accompanying malefics", () => {
    const frame = fixture();
    frame.context.activePalace.stars?.push({ name: "Vũ Khúc" });
    const rebuilt = buildMajorFortuneV1Frame(frame.context.chart, frame.context);
    expect(rebuilt.focusNode.isVCD).toBe(false);
    expect(rebuilt.focusNode.auxiliaryStars).toHaveLength(3);
  });
});
