import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { type SubmissionInputs, calculateScore } from "../lib/scoring";
import {
  AI_ADOPTION_BLOCKER_OPTIONS,
  AI_FREQUENCY_OPTIONS,
  AI_USAGE_DEPTH_OPTIONS,
  AUTOMATION_MINDSET_OPTIONS,
  EXPERIENCE_BANDS,
  LEARNING_VELOCITY_OPTIONS,
  PERSPECTIVE_OPTIONS,
  ROLES,
  SCENARIO_AUTOMATION_OPTIONS,
  SCENARIO_DEBUGGING_OPTIONS,
  SCENARIO_LEARNING_OPTIONS,
  SCENARIO_SHIPPING_OPTIONS,
  SKILL_RESILIENCE_OPTIONS,
  STACK_OPTIONS,
  UPSKILLING_CONSISTENCY_OPTIONS,
  WORKFLOW_MATURITY_OPTIONS,
} from "../lib/constants";
import { buildBenchmarkSummary } from "../lib/insights";

function normalizeSubmission<T extends Record<string, any> | null>(submission: T) {
  if (!submission) return submission;

  return {
    ...submission,
    recommendations:
      submission.recommendations ??
      [
        {
          dimension: "AI Adaptability",
          title: "Retake the v2 assessment",
          detail:
            "This is a legacy result from an earlier scoring model. Retake the assessment to unlock personalized recommendations, archetypes, and compare mode.",
        },
      ],
    archetype:
      submission.archetype ??
      {
        name: "Classic Result",
        description:
          "This result was generated before the latest v2 profile model. Retake the assessment to generate a richer benchmarked profile.",
      },
    badges: submission.badges ?? [],
  };
}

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
  },
  handler: async (ctx, args) => {
    assertIncludes(ROLES, args.role, "role");
    assertIncludes(EXPERIENCE_BANDS, args.experienceBand, "experienceBand");
    assertIncludes(AI_FREQUENCY_OPTIONS, args.aiFrequency, "aiFrequency");
    assertIncludes(LEARNING_VELOCITY_OPTIONS, args.learningVelocity, "learningVelocity");
    assertIncludes(AUTOMATION_MINDSET_OPTIONS, args.automationMindset, "automationMindset");
    assertIncludes(
      UPSKILLING_CONSISTENCY_OPTIONS,
      args.upskillingConsistency,
      "upskillingConsistency"
    );
    assertIncludes(SKILL_RESILIENCE_OPTIONS, args.skillResilience, "skillResilience");
    assertIncludes(SCENARIO_DEBUGGING_OPTIONS, args.scenarioDebugging, "scenarioDebugging");
    assertIncludes(SCENARIO_SHIPPING_OPTIONS, args.scenarioShipping, "scenarioShipping");
    assertIncludes(SCENARIO_AUTOMATION_OPTIONS, args.scenarioAutomation, "scenarioAutomation");
    assertIncludes(SCENARIO_LEARNING_OPTIONS, args.scenarioLearning, "scenarioLearning");

    if (args.stack.length < 1 || args.stack.length > 3) {
      throw new Error("Select 1–3 stack items");
    }
    for (const s of args.stack) {
      assertIncludes(STACK_OPTIONS, s, "stack");
    }

    if (args.aiFrequency === "Never") {
      if (args.aiUsageDepth.length > 0) {
        throw new Error("AI usage areas must stay empty when AI frequency is Never");
      }
    } else if (args.aiUsageDepth.length < 1) {
      throw new Error("Select at least 1 AI usage area");
    }

    for (const d of args.aiUsageDepth) {
      assertIncludes(AI_USAGE_DEPTH_OPTIONS, d, "aiUsageDepth");
    }

    if (args.aiFrequency === "Never" || args.aiFrequency === "Monthly") {
      if (!args.aiAdoptionBlocker) {
        throw new Error("Please tell us what is blocking adoption");
      }
      assertIncludes(AI_ADOPTION_BLOCKER_OPTIONS, args.aiAdoptionBlocker, "aiAdoptionBlocker");
    }

    if (args.workflowMaturity) {
      assertIncludes(WORKFLOW_MATURITY_OPTIONS, args.workflowMaturity, "workflowMaturity");
    }

    if (
      (args.aiFrequency === "Daily" || args.aiFrequency === "Multiple times/day") &&
      !args.workflowMaturity
    ) {
      throw new Error("Please describe how deeply AI is embedded in your workflow");
    }

    if (args.preferredPerspective) {
      assertIncludes(PERSPECTIVE_OPTIONS, args.preferredPerspective, "preferredPerspective");
    }

    const inputs: SubmissionInputs = {
      role: args.role as SubmissionInputs["role"],
      experienceBand: args.experienceBand as SubmissionInputs["experienceBand"],
      stack: args.stack as SubmissionInputs["stack"],
      aiFrequency: args.aiFrequency as SubmissionInputs["aiFrequency"],
      aiUsageDepth: args.aiUsageDepth as SubmissionInputs["aiUsageDepth"],
      aiAdoptionBlocker: args.aiAdoptionBlocker as SubmissionInputs["aiAdoptionBlocker"],
      workflowMaturity: args.workflowMaturity as SubmissionInputs["workflowMaturity"],
      learningVelocity: args.learningVelocity as SubmissionInputs["learningVelocity"],
      automationMindset: args.automationMindset as SubmissionInputs["automationMindset"],
      upskillingConsistency:
        args.upskillingConsistency as SubmissionInputs["upskillingConsistency"],
      skillResilience: args.skillResilience as SubmissionInputs["skillResilience"],
      scenarioDebugging: args.scenarioDebugging as SubmissionInputs["scenarioDebugging"],
      scenarioShipping: args.scenarioShipping as SubmissionInputs["scenarioShipping"],
      scenarioAutomation: args.scenarioAutomation as SubmissionInputs["scenarioAutomation"],
      scenarioLearning: args.scenarioLearning as SubmissionInputs["scenarioLearning"],
      preferredPerspective: args.preferredPerspective,
    };

    const { score, category, breakdown, recommendations, archetype, badges } =
      calculateScore(inputs);

    const submissionId = await ctx.db.insert("submissions", {
      createdAt: Date.now(),
      ...args,
      score,
      category,
      breakdown,
      recommendations,
      archetype,
      badges,
      hasPollVote: false,
    });

    return submissionId;
  },
});

export const getSubmission = query({
  args: { id: v.id("submissions") },
  handler: async (ctx, args) => {
    const submission = await ctx.db.get(args.id);
    return normalizeSubmission(submission);
  },
});

export const getSubmissionBenchmark = query({
  args: { id: v.id("submissions") },
  handler: async (ctx, args) => {
    const submission = await ctx.db.get(args.id);
    if (!submission) return null;

    const submissions = await ctx.db.query("submissions").collect();
    return buildBenchmarkSummary(submission, submissions);
  },
});
