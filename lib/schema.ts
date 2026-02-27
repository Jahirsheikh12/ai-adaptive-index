import { z } from "zod/v4";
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
    .array(z.enum(AI_USAGE_DEPTH_OPTIONS))
    .min(1, "Select at least 1 usage area"),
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
  preferredPerspective: z.enum(PERSPECTIVE_OPTIONS).optional(),
});

export type TestFormData = z.infer<typeof testFormSchema>;
