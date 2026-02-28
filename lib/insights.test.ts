import { describe, expect, it } from "vitest";

import { SCORE_BUCKETS } from "./constants";
import {
  buildBenchmarkSummary,
  buildInsightsSnapshot,
  calculatePercentile,
  createEmptyScoreBuckets,
  filterSubmissions,
  getScoreBucketKey,
} from "./insights";

const submissions = [
  {
    _id: "a",
    createdAt: 10,
    role: "Frontend",
    experienceBand: "1–3",
    aiFrequency: "Weekly",
    score: 58,
    archetype: { name: "Pragmatic Adapter" },
  },
  {
    _id: "b",
    createdAt: 20,
    role: "Frontend",
    experienceBand: "3–5",
    aiFrequency: "Daily",
    score: 77,
    archetype: { name: "Workflow Hacker" },
  },
  {
    _id: "c",
    createdAt: 30,
    role: "Backend",
    experienceBand: "3–5",
    aiFrequency: "Daily",
    score: 82,
    archetype: { name: "Systems Brain" },
  },
  {
    _id: "d",
    createdAt: 40,
    role: "Backend",
    experienceBand: "5–8",
    aiFrequency: "Multiple times/day",
    score: 90,
    archetype: { name: "Workflow Hacker" },
  },
];

const pollVotes = [
  { createdAt: 15, answer: "Mostly augment developers" },
  { createdAt: 25, answer: "Mostly augment developers" },
  { createdAt: 35, answer: "Restructure teams significantly" },
];

describe("insights helpers", () => {
  it("creates Convex-safe empty score buckets", () => {
    const buckets = createEmptyScoreBuckets();

    expect(Object.keys(buckets)).toEqual(
      SCORE_BUCKETS.map((bucket) => bucket.key)
    );
    expect(Object.values(buckets)).toEqual([0, 0, 0, 0, 0]);
  });

  it("maps scores into expected buckets", () => {
    expect(getScoreBucketKey(0)).toBe("emerging");
    expect(getScoreBucketKey(39)).toBe("emerging");
    expect(getScoreBucketKey(40)).toBe("aware");
    expect(getScoreBucketKey(60)).toBe("ready");
    expect(getScoreBucketKey(75)).toBe("integrated");
    expect(getScoreBucketKey(100)).toBe("native");
  });

  it("calculates percentile with ties safely", () => {
    expect(calculatePercentile(77, [58, 77, 82, 90])).toBe(38);
    expect(calculatePercentile(90, [58, 77, 82, 90])).toBe(88);
  });

  it("filters submissions by selected cohorts", () => {
    expect(filterSubmissions(submissions, { role: "Frontend" })).toHaveLength(2);
    expect(
      filterSubmissions(submissions, {
        role: "Backend",
        aiFrequency: "Daily",
      })
    ).toHaveLength(1);
  });

  it("builds benchmark summaries for a target submission", () => {
    const summary = buildBenchmarkSummary(submissions[1], submissions);

    expect(summary.totalSubmissions).toBe(4);
    expect(summary.roleCount).toBe(2);
    expect(summary.experienceCount).toBe(2);
    expect(summary.overallAverage).toBe(77);
    expect(summary.roleAverage).toBe(68);
  });

  it("builds filtered insights with highlights", () => {
    const snapshot = buildInsightsSnapshot(submissions, pollVotes, {
      aiFrequency: "Daily",
    });

    expect(snapshot.total).toBe(2);
    expect(snapshot.averageScore).toBe(80);
    expect(snapshot.highlights.topRole).toBe("Backend");
    expect(snapshot.highlights.commonArchetype).toBe("Workflow Hacker");
    expect(snapshot.highlights.leadingPollOption).toBe("Mostly augment developers");
  });
});
