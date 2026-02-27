import { query } from "./_generated/server";

export const getInsights = query({
  handler: async (ctx) => {
    const submissions = await ctx.db.query("submissions").collect();
    const pollVotes = await ctx.db.query("pollVotes").collect();

    const total = submissions.length;
    const lastUpdatedAt = Math.max(
      ...submissions.map((s) => s.createdAt),
      ...pollVotes.map((p) => p.createdAt),
      0
    );

    if (total === 0) {
      return {
        total: 0,
        averageScore: 0,
        scoreBuckets: { "0-40": 0, "40-60": 0, "60-75": 0, "75-90": 0, "90-100": 0 },
        roleAverages: {} as Record<string, { count: number; average: number }>,
        aiFrequencyDistribution: {} as Record<string, number>,
        pollResults: {} as Record<string, number>,
        lastUpdatedAt,
      };
    }

    const averageScore = Math.round(
      submissions.reduce((sum, s) => sum + s.score, 0) / total
    );

    // Score buckets
    const scoreBuckets = { "0-40": 0, "40-60": 0, "60-75": 0, "75-90": 0, "90-100": 0 };
    for (const s of submissions) {
      if (s.score < 40) scoreBuckets["0-40"]++;
      else if (s.score < 60) scoreBuckets["40-60"]++;
      else if (s.score < 75) scoreBuckets["60-75"]++;
      else if (s.score < 90) scoreBuckets["75-90"]++;
      else scoreBuckets["90-100"]++;
    }

    // Role averages
    const roleData: Record<string, { total: number; count: number }> = {};
    for (const s of submissions) {
      if (!roleData[s.role]) roleData[s.role] = { total: 0, count: 0 };
      roleData[s.role].total += s.score;
      roleData[s.role].count++;
    }
    const roleAverages: Record<string, { count: number; average: number }> = {};
    for (const [role, data] of Object.entries(roleData)) {
      roleAverages[role] = {
        count: data.count,
        average: Math.round(data.total / data.count),
      };
    }

    // AI frequency distribution
    const aiFrequencyDistribution: Record<string, number> = {};
    for (const s of submissions) {
      aiFrequencyDistribution[s.aiFrequency] =
        (aiFrequencyDistribution[s.aiFrequency] || 0) + 1;
    }

    // Poll results
    const pollResults: Record<string, number> = {};
    for (const v of pollVotes) {
      pollResults[v.answer] = (pollResults[v.answer] || 0) + 1;
    }

    return {
      total,
      averageScore,
      scoreBuckets,
      roleAverages,
      aiFrequencyDistribution,
      pollResults,
      lastUpdatedAt,
    };
  },
});
