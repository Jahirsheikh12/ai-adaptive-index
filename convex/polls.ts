import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { POLL_OPTIONS } from "../lib/constants";

export const submitPollVote = mutation({
  args: {
    submissionId: v.id("submissions"),
    answer: v.string(),
  },
  handler: async (ctx, args) => {
    if (!(POLL_OPTIONS as readonly string[]).includes(args.answer)) {
      throw new Error("Invalid poll answer");
    }

    // Check if this submission already has a poll vote
    const submission = await ctx.db.get(args.submissionId);
    if (!submission) {
      throw new Error("Submission not found");
    }
    if (submission.hasPollVote) {
      throw new Error("You have already voted");
    }

    // Also check pollVotes table for safety
    const existing = await ctx.db
      .query("pollVotes")
      .withIndex("by_submissionId", (q) =>
        q.eq("submissionId", args.submissionId)
      )
      .first();

    if (existing) {
      throw new Error("You have already voted");
    }

    await ctx.db.insert("pollVotes", {
      createdAt: Date.now(),
      submissionId: args.submissionId,
      answer: args.answer,
    });

    // Mark submission as having voted
    await ctx.db.patch(args.submissionId, { hasPollVote: true });

    return { success: true };
  },
});
