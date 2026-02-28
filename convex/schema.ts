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
    aiAdoptionBlocker: v.optional(v.string()),
    workflowMaturity: v.optional(v.string()),
    learningVelocity: v.string(),
    automationMindset: v.string(),
    upskillingConsistency: v.string(),
    skillResilience: v.string(),
    scenarioDebugging: v.string(),
    scenarioShipping: v.string(),
    scenarioAutomation: v.string(),
    scenarioLearning: v.string(),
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
    recommendations: v.array(
      v.object({
        dimension: v.string(),
        title: v.string(),
        detail: v.string(),
      })
    ),
    archetype: v.object({
      name: v.string(),
      description: v.string(),
    }),
    badges: v.array(
      v.object({
        label: v.string(),
        detail: v.string(),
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
