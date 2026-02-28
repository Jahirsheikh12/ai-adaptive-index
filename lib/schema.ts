import { z } from "zod/v4";
import {
  ROLES,
  EXPERIENCE_BANDS,
  STACK_OPTIONS,
  AI_FREQUENCY_OPTIONS,
  AI_USAGE_DEPTH_OPTIONS,
  AI_ADOPTION_BLOCKER_OPTIONS,
  WORKFLOW_MATURITY_OPTIONS,
  LEARNING_VELOCITY_OPTIONS,
  AUTOMATION_MINDSET_OPTIONS,
  UPSKILLING_CONSISTENCY_OPTIONS,
  SKILL_RESILIENCE_OPTIONS,
  PERSPECTIVE_OPTIONS,
  SCENARIO_DEBUGGING_OPTIONS,
  SCENARIO_SHIPPING_OPTIONS,
  SCENARIO_AUTOMATION_OPTIONS,
  SCENARIO_LEARNING_OPTIONS,
} from "./constants";

export const testFormSchema = z.object({
  role: z.enum(ROLES, { message: "Please select a role" }),
  experienceBand: z.enum(EXPERIENCE_BANDS, {
    message: "Please select experience level",
  }),
  stack: z
    .array(z.enum(STACK_OPTIONS))
    .min(1, "Select at least 1 technology")
    .max(3, "Select up to 3 technologies"),
  aiFrequency: z.enum(AI_FREQUENCY_OPTIONS, {
    message: "Please select AI usage frequency",
  }),
  aiUsageDepth: z
    .array(z.enum(AI_USAGE_DEPTH_OPTIONS)),
  aiAdoptionBlocker: z.enum(AI_ADOPTION_BLOCKER_OPTIONS).optional(),
  workflowMaturity: z.enum(WORKFLOW_MATURITY_OPTIONS).optional(),
  learningVelocity: z.enum(LEARNING_VELOCITY_OPTIONS, {
    message: "Please select learning velocity",
  }),
  automationMindset: z.enum(AUTOMATION_MINDSET_OPTIONS, {
    message: "Please select automation mindset",
  }),
  upskillingConsistency: z.enum(UPSKILLING_CONSISTENCY_OPTIONS, {
    message: "Please select upskilling consistency",
  }),
  skillResilience: z.enum(SKILL_RESILIENCE_OPTIONS, {
    message: "Please select skill resilience",
  }),
  scenarioDebugging: z.enum(SCENARIO_DEBUGGING_OPTIONS, {
    message: "Please select a debugging scenario response",
  }),
  scenarioShipping: z.enum(SCENARIO_SHIPPING_OPTIONS, {
    message: "Please select a shipping scenario response",
  }),
  scenarioAutomation: z.enum(SCENARIO_AUTOMATION_OPTIONS, {
    message: "Please select an automation scenario response",
  }),
  scenarioLearning: z.enum(SCENARIO_LEARNING_OPTIONS, {
    message: "Please select a learning scenario response",
  }),
  preferredPerspective: z.enum(PERSPECTIVE_OPTIONS).optional(),
}).superRefine((data, ctx) => {
  if (data.aiFrequency === "Never" && data.aiUsageDepth.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["aiUsageDepth"],
      message: "AI usage areas should stay empty if you do not use AI tools yet.",
    });
  }

  if (data.aiFrequency !== "Never" && data.aiUsageDepth.length < 1) {
    ctx.addIssue({
      code: "custom",
      path: ["aiUsageDepth"],
      message: "Select at least 1 usage area",
    });
  }

  if (
    (data.aiFrequency === "Never" || data.aiFrequency === "Monthly") &&
    !data.aiAdoptionBlocker
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["aiAdoptionBlocker"],
      message: "Tell us what is holding adoption back right now.",
    });
  }

  if (
    (data.aiFrequency === "Daily" || data.aiFrequency === "Multiple times/day") &&
    !data.workflowMaturity
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["workflowMaturity"],
      message: "Tell us how deeply AI is embedded into your workflow.",
    });
  }
});

export type TestFormData = z.infer<typeof testFormSchema>;
