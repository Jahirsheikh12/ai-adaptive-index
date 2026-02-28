import { describe, expect, it } from "vitest";
import {
  calculateDimensionScores,
  calculateFinalScore,
  calculateScore,
  getCategory,
  type SubmissionInputs,
} from "./scoring";

const baseInput: SubmissionInputs = {
  role: "Fullstack",
  experienceBand: "3–5",
  stack: ["Next.js", "TypeScript", "Docker/K8s"],
  aiFrequency: "Daily",
  aiUsageDepth: ["Debugging", "Refactoring", "Tests", "System design"],
  learningVelocity: "Weekly",
  automationMindset: "Actively automate",
  upskillingConsistency: "Regularly",
  skillResilience: "High",
  preferredPerspective: "Balanced",
};

describe("scoring engine", () => {
  it("builds all six weighted dimensions", () => {
    const dimensions = calculateDimensionScores(baseInput);
    expect(dimensions).toHaveLength(6);
    expect(dimensions.reduce((sum, item) => sum + item.weight, 0)).toBeCloseTo(1);
  });

  it("is deterministic with the same seed", () => {
    const a = calculateScore(baseInput, "submission-123");
    const b = calculateScore(baseInput, "submission-123");
    expect(a.score).toBe(b.score);
    expect(a.category).toBe(b.category);
  });

  it("is deterministic from the same semantic inputs", () => {
    const a = calculateScore(baseInput);
    const b = calculateScore({
      ...baseInput,
      stack: ["Docker/K8s", "Next.js", "TypeScript"],
      aiUsageDepth: ["System design", "Tests", "Refactoring", "Debugging"],
    });

    expect(a.score).toBe(b.score);
    expect(a.category).toBe(b.category);
  });

  it("can disable bounded variance", () => {
    const withVariance = calculateScore(baseInput, "submission-123");
    const withoutVariance = calculateScore(baseInput, "submission-123", {
      enableVariance: false,
    });
    expect(withoutVariance.score).toBe(calculateFinalScore(withoutVariance.breakdown));
    expect(withVariance.score).not.toBe(withoutVariance.score);
  });

  it("clamps final scores into 0..100", () => {
    expect(calculateFinalScore([{ name: "x", score: 100, weight: 1, weighted: 150, description: "" }])).toBe(100);
    expect(calculateFinalScore([{ name: "x", score: 0, weight: 1, weighted: -10, description: "" }])).toBe(0);
  });

  it("maps categories at boundaries", () => {
    expect(getCategory(0)).toBe("Emerging Adapter");
    expect(getCategory(40)).toBe("AI-Aware");
    expect(getCategory(60)).toBe("Leverage Ready");
    expect(getCategory(75)).toBe("AI-Integrated");
    expect(getCategory(100)).toBe("AI-Native");
  });
});
