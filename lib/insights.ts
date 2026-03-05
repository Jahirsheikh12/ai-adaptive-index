import { SCORE_BUCKETS, type ScoreBucketKey } from "./constants";

export type ScoreBucketCounts = Record<ScoreBucketKey, number>;

export interface InsightSubmissionRecord {
  _id?: string;
  createdAt: number;
  role: string;
  experienceBand: string;
  aiFrequency: string;
  score: number;
  archetype?: {
    name: string;
    description?: string;
  } | null;
}

export interface PollVoteRecord {
  createdAt: number;
  answer: string;
}

export interface InsightFilters {
  role?: string;
  experienceBand?: string;
  aiFrequency?: string;
}

export interface BenchmarkSummary {
  overallAverage: number;
  overallPercentile: number;
  roleAverage: number | null;
  rolePercentile: number | null;
  experienceAverage: number | null;
  experiencePercentile: number | null;
  totalSubmissions: number;
  roleCount: number;
  experienceCount: number;
}

export interface InsightsSnapshot {
  total: number;
  averageScore: number;
  scoreBuckets: ScoreBucketCounts;
  roleAverages: Record<string, { count: number; average: number }>;
  experienceAverages: Record<string, { count: number; average: number }>;
  aiFrequencyDistribution: Record<string, number>;
  pollResults: Record<string, number>;
  archetypeDistribution: Record<string, number>;
  highlights: {
    topRole: string | null;
    dominantAiFrequency: string | null;
    commonArchetype: string | null;
    leadingPollOption: string | null;
  };
  lastUpdatedAt: number;
}

export function createEmptyScoreBuckets(): ScoreBucketCounts {
  return SCORE_BUCKETS.reduce<ScoreBucketCounts>((acc, bucket) => {
    acc[bucket.key] = 0;
    return acc;
  }, {} as ScoreBucketCounts);
}

export function getScoreBucketKey(score: number): ScoreBucketKey {
  const bucket = SCORE_BUCKETS.find((item) => score >= item.min && score < item.max);
  return bucket?.key ?? "native";
}

function roundAverage(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildAverageMap(
  submissions: InsightSubmissionRecord[],
  key: "role" | "experienceBand"
): Record<string, { count: number; average: number }> {
  const grouped: Record<string, number[]> = {};

  for (const submission of submissions) {
    const bucket =
      key === "experienceBand"
        ? submission[key].replaceAll("–", "-")
        : submission[key];
    grouped[bucket] ??= [];
    grouped[bucket].push(submission.score);
  }

  return Object.fromEntries(
    Object.entries(grouped).map(([name, scores]) => [
      name,
      { count: scores.length, average: roundAverage(scores) },
    ])
  );
}

function buildDistribution(
  entries: string[]
): Record<string, number> {
  return entries.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

function getTopKey(distribution: Record<string, number>): string | null {
  const sorted = Object.entries(distribution).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] ?? null;
}

export function filterSubmissions(
  submissions: InsightSubmissionRecord[],
  filters: InsightFilters = {}
): InsightSubmissionRecord[] {
  return submissions.filter((submission) => {
    if (filters.role && submission.role !== filters.role) return false;
    if (filters.experienceBand && submission.experienceBand !== filters.experienceBand) {
      return false;
    }
    if (filters.aiFrequency && submission.aiFrequency !== filters.aiFrequency) return false;
    return true;
  });
}

export function calculatePercentile(score: number, scores: number[]): number {
  if (scores.length === 0) return 0;
  const lower = scores.filter((item) => item < score).length;
  const equal = scores.filter((item) => item === score).length;
  return Math.round(((lower + equal * 0.5) / scores.length) * 100);
}

export function buildBenchmarkSummary(
  target: InsightSubmissionRecord,
  submissions: InsightSubmissionRecord[]
): BenchmarkSummary {
  const overallScores = submissions.map((submission) => submission.score);
  const roleCohort = submissions.filter((submission) => submission.role === target.role);
  const experienceCohort = submissions.filter(
    (submission) => submission.experienceBand === target.experienceBand
  );

  return {
    overallAverage: roundAverage(overallScores),
    overallPercentile: calculatePercentile(target.score, overallScores),
    roleAverage: roleCohort.length ? roundAverage(roleCohort.map((item) => item.score)) : null,
    rolePercentile: roleCohort.length
      ? calculatePercentile(target.score, roleCohort.map((item) => item.score))
      : null,
    experienceAverage: experienceCohort.length
      ? roundAverage(experienceCohort.map((item) => item.score))
      : null,
    experiencePercentile: experienceCohort.length
      ? calculatePercentile(target.score, experienceCohort.map((item) => item.score))
      : null,
    totalSubmissions: submissions.length,
    roleCount: roleCohort.length,
    experienceCount: experienceCohort.length,
  };
}

export function buildInsightsSnapshot(
  submissions: InsightSubmissionRecord[],
  pollVotes: PollVoteRecord[],
  filters: InsightFilters = {}
): InsightsSnapshot {
  const filteredSubmissions = filterSubmissions(submissions, filters);
  const total = filteredSubmissions.length;
  const scoreBuckets = createEmptyScoreBuckets();

  for (const submission of filteredSubmissions) {
    scoreBuckets[getScoreBucketKey(submission.score)] += 1;
  }

  const roleAverages = buildAverageMap(filteredSubmissions, "role");
  const experienceAverages = buildAverageMap(filteredSubmissions, "experienceBand");
  const aiFrequencyDistribution = buildDistribution(
    filteredSubmissions.map((submission) => submission.aiFrequency)
  );
  const archetypeDistribution = buildDistribution(
    filteredSubmissions
      .map((submission) => submission.archetype?.name)
      .filter((value): value is string => Boolean(value))
  );
  const pollResults = buildDistribution(pollVotes.map((vote) => vote.answer));
  const lastUpdatedAt = Math.max(
    ...filteredSubmissions.map((submission) => submission.createdAt),
    ...pollVotes.map((vote) => vote.createdAt),
    0
  );

  const topRole = Object.entries(roleAverages).sort((a, b) => b[1].average - a[1].average)[0]?.[0] ?? null;

  return {
    total,
    averageScore: roundAverage(filteredSubmissions.map((submission) => submission.score)),
    scoreBuckets,
    roleAverages,
    experienceAverages,
    aiFrequencyDistribution,
    pollResults,
    archetypeDistribution,
    highlights: {
      topRole,
      dominantAiFrequency: getTopKey(aiFrequencyDistribution),
      commonArchetype: getTopKey(archetypeDistribution),
      leadingPollOption: getTopKey(pollResults),
    },
    lastUpdatedAt,
  };
}
