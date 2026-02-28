import { query } from "./_generated/server";
import { v } from "convex/values";
import { buildInsightsSnapshot } from "../lib/insights";

export const getInsights = query({
  args: {
    role: v.optional(v.string()),
    experienceBand: v.optional(v.string()),
    aiFrequency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const submissions = await ctx.db.query("submissions").collect();
    const pollVotes = await ctx.db.query("pollVotes").collect();

    return buildInsightsSnapshot(submissions, pollVotes, args);
  },
});
