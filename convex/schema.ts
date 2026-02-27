import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  submissions: defineTable({
    createdAt: v.number(),
    role: v.string(),
    experienceBand: v.string(),
    stack: v.array(v.string()),
    aiFrequency: v.string(),
    aiUsageDepth: v.array(v.string()),
    learningVelocity: v.string(),
    automationMindset: v.string(),
    upskillingConsistency: v.string(),
    skillResilience: v.string(),
    preferredPerspective: v.optional(v.string()),
    score: v.number(),
    category: v.string(),
    breakdown: v.array(
      v.object({
        name: v.string(),
        score: v.number(),
        weight: v.number(),
        weighted: v.number(),
        description: v.string(),
      })
    ),
    hasPollVote: v.boolean(),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_role", ["role"]),

  pollVotes: defineTable({
    createdAt: v.number(),
    submissionId: v.id("submissions"),
    answer: v.string(),
  })
    .index("by_submissionId", ["submissionId"])
    .index("by_createdAt", ["createdAt"]),
});
