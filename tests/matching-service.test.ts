import { describe, expect, it } from "vitest";
import { scoreCandidate } from "@/lib/matching-service";
import type { CampusItemReport } from "@/types/campusfind";

const report = (overrides: Partial<CampusItemReport>): CampusItemReport => ({
  id: "report-id", type: "lost", title: "Black Lenovo laptop", category: "Electronics",
  description: "Black Lenovo laptop with a blue sticker", location: "Library floor 2",
  occurredAt: "2026-01-01T10:00:00.000Z", createdAt: "2026-01-01T10:00:00.000Z",
  status: "open", privateClueSummary: "blue sticker", reporterLabel: "Campus Member",
  source: "supabase", ...overrides,
});

describe("scoreCandidate", () => {
  it("rejects same-type candidates", () => expect(scoreCandidate(report({}), report({}))).toBeNull());
  it("rejects incompatible categories", () => expect(scoreCandidate(report({}), report({ type: "found", category: "Keys" }))).toBeNull());
  it("returns explainable evidence for a compatible candidate", () => {
    const result = scoreCandidate(report({ id: "lost" }), report({ id: "found", type: "found" }));
    expect(result).not.toBeNull();
    expect(result?.lostReportId).toBe("lost");
    expect(result?.foundReportId).toBe("found");
    expect(result?.evidence.length).toBeGreaterThanOrEqual(3);
    expect(result?.confidenceScore).toBeGreaterThanOrEqual(45);
  });
});
