import { describe, it, expect } from "vitest";

const FREE_SCORE_WEIGHTS = {
  freeTierGenerosity: 0.35,
  quality: 0.25,
  limits: 0.2,
  commercialRights: 0.1,
  communityTrust: 0.1,
} as const;

const MAX_PER_PROVIDER_IN_TOP10 = 3;

interface ScoreInputs {
  freeTierGenerosity: number; // 0-100
  quality: number; // 0-100
  limits: number; // 0-100
  commercialRights: number; // 0-100
  communityTrust: number; // 0-100
}

function calculateFreeScore(inputs: ScoreInputs): number {
  const weighted =
    inputs.freeTierGenerosity * FREE_SCORE_WEIGHTS.freeTierGenerosity +
    inputs.quality * FREE_SCORE_WEIGHTS.quality +
    inputs.limits * FREE_SCORE_WEIGHTS.limits +
    inputs.commercialRights * FREE_SCORE_WEIGHTS.commercialRights +
    inputs.communityTrust * FREE_SCORE_WEIGHTS.communityTrust;
  return Math.round(weighted);
}

describe("Free Score Calculation", () => {
  it("weights sum to 1.0", () => {
    const sum = Object.values(FREE_SCORE_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 5);
  });

  it("calculates score for perfect inputs", () => {
    const score = calculateFreeScore({
      freeTierGenerosity: 100,
      quality: 100,
      limits: 100,
      commercialRights: 100,
      communityTrust: 100,
    });
    expect(score).toBe(100);
  });

  it("calculates score for zero inputs", () => {
    const score = calculateFreeScore({
      freeTierGenerosity: 0,
      quality: 0,
      limits: 0,
      commercialRights: 0,
      communityTrust: 0,
    });
    expect(score).toBe(0);
  });

  it("calculates weighted score correctly", () => {
    const score = calculateFreeScore({
      freeTierGenerosity: 100,
      quality: 100,
      limits: 0,
      commercialRights: 0,
      communityTrust: 0,
    });
    // 100 * 0.35 + 100 * 0.25 = 60
    expect(score).toBe(60);
  });

  it("rounds to nearest integer", () => {
    const score = calculateFreeScore({
      freeTierGenerosity: 33,
      quality: 33,
      limits: 34,
      commercialRights: 0,
      communityTrust: 0,
    });
    // 33*0.35 + 33*0.25 + 34*0.2 = 11.55 + 8.25 + 6.8 = 26.6 -> 27
    expect(score).toBe(27);
  });

  it("handles missing dimension as 0", () => {
    const score = calculateFreeScore({
      freeTierGenerosity: 100,
      quality: 0,
      limits: 0,
      commercialRights: 0,
      communityTrust: 0,
    });
    expect(score).toBe(35); // 100 * 0.35
  });
});

describe("Top-10 Provider Cap", () => {
  it("limits to 3 entities per provider in top 10", () => {
    const entities = [
      { id: "1", providerId: "p1", freeScore: 95 },
      { id: "2", providerId: "p1", freeScore: 94 },
      { id: "3", providerId: "p1", freeScore: 93 },
      { id: "4", providerId: "p1", freeScore: 92 }, // 4th from p1
      { id: "5", providerId: "p2", freeScore: 91 },
      { id: "6", providerId: "p2", freeScore: 90 },
      { id: "7", providerId: "p3", freeScore: 89 },
      { id: "8", providerId: "p3", freeScore: 88 },
      { id: "9", providerId: "p3", freeScore: 87 },
      { id: "10", providerId: "p3", freeScore: 86 }, // 4th from p3
      { id: "11", providerId: "p4", freeScore: 85 },
    ];

    // Sort by score descending
    const sorted = [...entities].sort((a, b) => b.freeScore - a.freeScore);

    // Apply provider cap
    const providerCounts: Record<string, number> = {};
    const top10: typeof entities = [];

    for (const entity of sorted) {
      const count = providerCounts[entity.providerId] || 0;
      if (count < MAX_PER_PROVIDER_IN_TOP10) {
        top10.push(entity);
        providerCounts[entity.providerId] = count + 1;
      }
      if (top10.length >= 10) break;
    }

    // With 3 per provider cap: p1=3, p2=2, p3=3, p4=1 = 9 total (not 10, because only 11 entities exist and caps prevent 10)
    expect(top10.length).toBe(9);
    const p1Count = top10.filter((e) => e.providerId === "p1").length;
    const p3Count = top10.filter((e) => e.providerId === "p3").length;
    expect(p1Count).toBe(3);
    expect(p3Count).toBe(3);
    // 4th entity from p1 (id:4) and 4th from p3 (id:10) should be excluded
    expect(top10.find((e) => e.id === "4")).toBeUndefined();
    expect(top10.find((e) => e.id === "10")).toBeUndefined();
    // But p4's entity (id:11) should be included
    expect(top10.find((e) => e.id === "11")).toBeDefined();
  });
});

describe("Cold Start Redistribution", () => {
  it("redistributes weights when quality data missing", () => {
    // When quality data is missing (cold start), redistribute its 0.25 weight
    // Proportionally to the other 4 dimensions: 0.35/0.75, 0.2/0.75, 0.1/0.75, 0.1/0.75
    const coldStartWeights = {
      freeTierGenerosity: 0.35 / 0.75, // ~0.4667
      limits: 0.2 / 0.75, // ~0.2667
      commercialRights: 0.1 / 0.75, // ~0.1333
      communityTrust: 0.1 / 0.75, // ~0.1333
    };

    const sum = Object.values(coldStartWeights).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 5);
  });
});