import { describe, expect, it } from "vitest";
import {
  buildRecommendations,
  calculateDimensionScores,
  calculateFinalScore,
  calculateScore,
  deriveArchetype,
  deriveBadges,
  getCategory,
  type SubmissionInputs,
} from "./scoring";

const highLeverageInput: SubmissionInputs = {
  role: "Fullstack",
  experienceBand: "3–5",
  stack: ["Next.js", "TypeScript", "Docker/K8s"],
  aiFrequency: "Daily",
  aiUsageDepth: ["Debugging", "Refactoring", "Tests", "System design"],
  workflowMaturity: "AI is part of my daily loop",
  learningVelocity: "Weekly",
  automationMindset: "Actively automate",
  upskillingConsistency: "Regularly",
  skillResilience: "High",
  scenarioDebugging: "Use AI to inspect logs, propose fixes, and add tests",
  scenarioShipping: "Use AI to draft, refine, and test before shipping",
  scenarioAutomation: "Automate it fast and reuse it across the team",
  scenarioLearning: "Ship something real, document lessons, and refine with AI feedback",
  preferredPerspective: "Balanced",
};

const lowAdoptionInput: SubmissionInputs = {
  role: "Backend",
  experienceBand: "1–3",
  stack: ["Java/Kotlin", "PostgreSQL", "AWS"],
  aiFrequency: "Never",
  aiUsageDepth: [],
  aiAdoptionBlocker: "Not sure where to start",
  learningVelocity: "Sometimes",
  automationMindset: "Neutral",
  upskillingConsistency: "Occasionally",
  skillResilience: "Medium",
  scenarioDebugging: "Trace it manually and search docs/forums",
  scenarioShipping: "Code it manually and hope to catch issues later",
  scenarioAutomation: "Make a note to fix it later",
  scenarioLearning: "Skim articles when I have spare time",
  preferredPerspective: "Balanced",
};

describe("scoring engine", () => {
  it("builds all six weighted dimensions", () => {
    const dimensions = calculateDimensionScores(highLeverageInput);
    expect(dimensions).toHaveLength(6);
    expect(dimensions.reduce((sum, item) => sum + item.weight, 0)).toBeCloseTo(1);
  });

  it("is deterministic with the same seed", () => {
    const a = calculateScore(highLeverageInput, "submission-123");
    const b = calculateScore(highLeverageInput, "submission-123");
    expect(a.score).toBe(b.score);
    expect(a.category).toBe(b.category);
    expect(a.archetype.name).toBe(b.archetype.name);
  });

  it("is deterministic from the same semantic inputs", () => {
    const a = calculateScore(highLeverageInput);
    const b = calculateScore({
      ...highLeverageInput,
      stack: ["Docker/K8s", "Next.js", "TypeScript"],
      aiUsageDepth: ["System design", "Tests", "Refactoring", "Debugging"],
    });

    expect(a.score).toBe(b.score);
    expect(a.category).toBe(b.category);
  });

  it("can disable bounded variance", () => {
    const withVariance = calculateScore(highLeverageInput, "submission-123");
    const withoutVariance = calculateScore(highLeverageInput, "submission-123", {
      enableVariance: false,
    });
    expect(withoutVariance.score).toBe(calculateFinalScore(withoutVariance.breakdown));
    expect(withVariance.score).not.toBe(withoutVariance.score);
  });

  it("clamps final scores into 0..100", () => {
    expect(
      calculateFinalScore([
        { name: "x", score: 100, weight: 1, weighted: 150, description: "" },
      ])
    ).toBe(100);
    expect(
      calculateFinalScore([
        { name: "x", score: 0, weight: 1, weighted: -10, description: "" },
      ])
    ).toBe(0);
  });

  it("maps categories at boundaries", () => {
    expect(getCategory(0)).toBe("Emerging Adapter");
    expect(getCategory(40)).toBe("AI-Aware");
    expect(getCategory(60)).toBe("Leverage Ready");
    expect(getCategory(75)).toBe("AI-Integrated");
    expect(getCategory(100)).toBe("AI-Native");
  });

  it("creates actionable recommendations from weak dimensions", () => {
    const dimensions = calculateDimensionScores(lowAdoptionInput);
    const recommendations = buildRecommendations(dimensions, lowAdoptionInput);

    expect(recommendations).toHaveLength(3);
    expect(
      recommendations.some((item) => /week|workflow|AI|automation/i.test(item.detail))
    ).toBe(true);
  });

  it("derives archetypes and badges from real signals", () => {
    const highDimensions = calculateDimensionScores(highLeverageInput);
    const lowDimensions = calculateDimensionScores(lowAdoptionInput);

    expect(deriveArchetype(highLeverageInput, highDimensions, 86).name).toBe(
      "Workflow Hacker"
    );
    expect(deriveArchetype(lowAdoptionInput, lowDimensions, 48).name).toBe(
      "Late Bloomer"
    );
    expect(deriveBadges(highLeverageInput, highDimensions, 86)).toHaveLength(3);
  });
});
