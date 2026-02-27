import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import {
  type SubmissionInputs,
  calculateScore,
} from "../lib/scoring";
import {
  ROLES,
  EXPERIENCE_BANDS,
  STACK_OPTIONS,
  AI_FREQUENCY_OPTIONS,
  AI_USAGE_DEPTH_OPTIONS,
  LEARNING_VELOCITY_OPTIONS,
  AUTOMATION_MINDSET_OPTIONS,
  UPSKILLING_CONSISTENCY_OPTIONS,
  SKILL_RESILIENCE_OPTIONS,
  PERSPECTIVE_OPTIONS,
} from "../lib/constants";

function assertIncludes(arr: readonly string[], val: string, field: string) {
  if (!arr.includes(val)) {
    throw new Error(`Invalid ${field}: ${val}`);
  }
}

export const createSubmission = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    // Server-side validation
    assertIncludes(ROLES, args.role, "role");
    assertIncludes(EXPERIENCE_BANDS, args.experienceBand, "experienceBand");
    assertIncludes(AI_FREQUENCY_OPTIONS, args.aiFrequency, "aiFrequency");
    assertIncludes(LEARNING_VELOCITY_OPTIONS, args.learningVelocity, "learningVelocity");
    assertIncludes(AUTOMATION_MINDSET_OPTIONS, args.automationMindset, "automationMindset");
    assertIncludes(UPSKILLING_CONSISTENCY_OPTIONS, args.upskillingConsistency, "upskillingConsistency");
    assertIncludes(SKILL_RESILIENCE_OPTIONS, args.skillResilience, "skillResilience");

    if (args.stack.length < 1 || args.stack.length > 3) {
      throw new Error("Select 1–3 stack items");
    }
    for (const s of args.stack) {
      assertIncludes(STACK_OPTIONS, s, "stack");
    }

    if (args.aiUsageDepth.length < 1) {
      throw new Error("Select at least 1 AI usage area");
    }
    for (const d of args.aiUsageDepth) {
      assertIncludes(AI_USAGE_DEPTH_OPTIONS, d, "aiUsageDepth");
    }

    if (args.preferredPerspective) {
      assertIncludes(PERSPECTIVE_OPTIONS, args.preferredPerspective, "preferredPerspective");
    }

    const inputs: SubmissionInputs = {
      role: args.role as SubmissionInputs["role"],
      experienceBand: args.experienceBand,
      stack: args.stack as SubmissionInputs["stack"],
      aiFrequency: args.aiFrequency as SubmissionInputs["aiFrequency"],
      aiUsageDepth: args.aiUsageDepth as SubmissionInputs["aiUsageDepth"],
      learningVelocity: args.learningVelocity as SubmissionInputs["learningVelocity"],
      automationMindset: args.automationMindset as SubmissionInputs["automationMindset"],
      upskillingConsistency: args.upskillingConsistency as SubmissionInputs["upskillingConsistency"],
      skillResilience: args.skillResilience as SubmissionInputs["skillResilience"],
      preferredPerspective: args.preferredPerspective,
    };

    const tempId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const { score, category, breakdown } = calculateScore(inputs, tempId);

    const submissionId = await ctx.db.insert("submissions", {
      createdAt: Date.now(),
      ...args,
      score,
      category,
      breakdown,
      hasPollVote: false,
    });

    return submissionId;
  },
});

export const getSubmission = query({
  args: { id: v.id("submissions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
