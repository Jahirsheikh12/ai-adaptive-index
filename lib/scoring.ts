import {
  type AiAdoptionBlocker,
  type AiFrequency,
  type AiUsageDepth,
  type AutomationMindset,
  type ExperienceBand,
  MODERN_STACKS,
  type LearningVelocity,
  type Role,
  SCORE_CATEGORIES,
  type ScenarioAutomation,
  type ScenarioDebugging,
  type ScenarioLearning,
  type ScenarioShipping,
  type SkillResilience,
  type Stack,
  type UpskillingConsistency,
  type WorkflowMaturity,
} from "./constants";

export interface SubmissionInputs {
  role: Role;
  experienceBand: ExperienceBand;
  stack: Stack[];
  aiFrequency: AiFrequency;
  aiUsageDepth: AiUsageDepth[];
  aiAdoptionBlocker?: AiAdoptionBlocker;
  workflowMaturity?: WorkflowMaturity;
  learningVelocity: LearningVelocity;
  automationMindset: AutomationMindset;
  upskillingConsistency: UpskillingConsistency;
  skillResilience: SkillResilience;
  scenarioDebugging: ScenarioDebugging;
  scenarioShipping: ScenarioShipping;
  scenarioAutomation: ScenarioAutomation;
  scenarioLearning: ScenarioLearning;
  preferredPerspective?: string;
}

export interface DimensionScore {
  name: string;
  score: number;
  weight: number;
  weighted: number;
  description: string;
}

export interface Recommendation {
  dimension: string;
  title: string;
  detail: string;
}

export interface Badge {
  label: string;
  detail: string;
}

export interface ArchetypeProfile {
  name: string;
  description: string;
}

export interface ScoringResult {
  score: number;
  category: string;
  breakdown: DimensionScore[];
  recommendations: Recommendation[];
  archetype: ArchetypeProfile;
  badges: Badge[];
}

interface FinalScoreOptions {
  varianceSeed?: string;
  enableVariance?: boolean;
}

const AI_FREQUENCY_SCORES: Record<AiFrequency, number> = {
  Never: 0,
  Monthly: 28,
  Weekly: 56,
  Daily: 82,
  "Multiple times/day": 100,
};

const ADOPTION_BLOCKER_SCORES: Record<AiAdoptionBlocker, number> = {
  "Not sure where to start": 30,
  "Tools still feel unreliable": 38,
  "Team or security restrictions": 44,
  "I prefer manual problem-solving": 24,
  "I have not made time to experiment": 34,
};

const WORKFLOW_MATURITY_SCORES: Record<WorkflowMaturity, number> = {
  "Mostly quick prompts": 42,
  "Regular coding copilot": 64,
  "AI is part of my daily loop": 84,
  "I design workflows around AI": 100,
};

const LEARNING_VELOCITY_SCORES: Record<LearningVelocity, number> = {
  Rarely: 12,
  Sometimes: 32,
  Monthly: 54,
  Weekly: 78,
  Daily: 100,
};

const UPSKILLING_SCORES: Record<UpskillingConsistency, number> = {
  "Not currently": 10,
  Occasionally: 54,
  Regularly: 100,
};

const AUTOMATION_SCORES: Record<AutomationMindset, number> = {
  Avoid: 8,
  Neutral: 36,
  "When needed": 68,
  "Actively automate": 100,
};

const SKILL_RESILIENCE_SCORES: Record<SkillResilience, number> = {
  Low: 18,
  Medium: 56,
  High: 92,
};

const DEBUGGING_SCENARIO_SCORES: Record<ScenarioDebugging, number> = {
  "Trace it manually and search docs/forums": 24,
  "Ask AI for likely causes, then verify locally": 58,
  "Use AI to inspect logs, propose fixes, and add tests": 84,
  "Combine AI, observability, and playbooks to narrow root cause fast": 100,
};

const SHIPPING_SCENARIO_SCORES: Record<ScenarioShipping, number> = {
  "Code it manually and hope to catch issues later": 22,
  "Use AI for boilerplate, but keep the rest traditional": 52,
  "Use AI to draft, refine, and test before shipping": 82,
  "Break it into tasks and orchestrate AI across coding, tests, and docs": 100,
};

const AUTOMATION_SCENARIO_SCORES: Record<ScenarioAutomation, number> = {
  "Do it manually every time": 12,
  "Make a note to fix it later": 34,
  "Write a script or template when it hurts enough": 72,
  "Automate it fast and reuse it across the team": 100,
};

const LEARNING_SCENARIO_SCORES: Record<ScenarioLearning, number> = {
  "Skim articles when I have spare time": 24,
  "Follow tutorials or AI summaries": 48,
  "Build small experiments and ask AI questions as I go": 78,
  "Ship something real, document lessons, and refine with AI feedback": 100,
};

const ROLE_SCORES: Record<Role, number> = {
  Frontend: 66,
  Backend: 62,
  Fullstack: 72,
  Mobile: 56,
  "DevOps/SRE": 78,
  "Data/ML": 88,
  Security: 64,
  QA: 54,
  "Student/Entry-level": 68,
  Other: 58,
};

const EXPERIENCE_MODIFIERS: Record<ExperienceBand, number> = {
  "0–1": -4,
  "1–3": 0,
  "3–5": 8,
  "5–8": 6,
  "8+": 0,
};

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return hash;
}

function boundedVariance(seed: string): number {
  const hash = simpleHash(seed);
  return (Math.abs(hash) % 7) - 3;
}

function createVarianceSeed(inputs: SubmissionInputs): string {
  return JSON.stringify({
    ...inputs,
    aiUsageDepth: [...inputs.aiUsageDepth].sort(),
    stack: [...inputs.stack].sort(),
  });
}

function getAiUsageDepthScore(aiUsageDepth: AiUsageDepth[]): number {
  return clampScore((aiUsageDepth.length / 9) * 100);
}

function getWorkflowSignal(inputs: SubmissionInputs): number {
  if (inputs.workflowMaturity) {
    return WORKFLOW_MATURITY_SCORES[inputs.workflowMaturity];
  }
  if (inputs.aiAdoptionBlocker) {
    return ADOPTION_BLOCKER_SCORES[inputs.aiAdoptionBlocker];
  }
  return inputs.aiFrequency === "Weekly" ? 52 : 24;
}

function computeAiIntegrationDepth(inputs: SubmissionInputs): number {
  const frequencyScore = AI_FREQUENCY_SCORES[inputs.aiFrequency];
  const depthScore = getAiUsageDepthScore(inputs.aiUsageDepth);
  const workflowScore = getWorkflowSignal(inputs);
  const debuggingScore = DEBUGGING_SCENARIO_SCORES[inputs.scenarioDebugging];
  const shippingScore = SHIPPING_SCENARIO_SCORES[inputs.scenarioShipping];

  return (
    frequencyScore * 0.42 +
    depthScore * 0.18 +
    workflowScore * 0.24 +
    debuggingScore * 0.06 +
    shippingScore * 0.1
  );
}

function computeLearningVelocity(inputs: SubmissionInputs): number {
  const velocityScore = LEARNING_VELOCITY_SCORES[inputs.learningVelocity];
  const upskillingScore = UPSKILLING_SCORES[inputs.upskillingConsistency];
  const scenarioScore = LEARNING_SCENARIO_SCORES[inputs.scenarioLearning];

  return velocityScore * 0.44 + upskillingScore * 0.24 + scenarioScore * 0.32;
}

function computeAutomationMindset(inputs: SubmissionInputs): number {
  const mindsetScore = AUTOMATION_SCORES[inputs.automationMindset];
  const scenarioScore = AUTOMATION_SCENARIO_SCORES[inputs.scenarioAutomation];

  return mindsetScore * 0.58 + scenarioScore * 0.42;
}

function computeStackModernity(stack: Stack[]): number {
  if (stack.length === 0) return 24;
  const modernCount = stack.filter((item) => MODERN_STACKS.includes(item)).length;
  const spreadBonus = new Set(stack).size === stack.length ? 6 : 0;
  return clampScore((modernCount / stack.length) * 94 + spreadBonus);
}

function computeSkillResilience(inputs: SubmissionInputs): number {
  const resilienceScore = SKILL_RESILIENCE_SCORES[inputs.skillResilience];
  const debuggingScore = DEBUGGING_SCENARIO_SCORES[inputs.scenarioDebugging];
  const learningScore = LEARNING_SCENARIO_SCORES[inputs.scenarioLearning];

  return resilienceScore * 0.58 + debuggingScore * 0.2 + learningScore * 0.22;
}

function computeRoleAdaptability(inputs: SubmissionInputs): number {
  const baseRoleScore = ROLE_SCORES[inputs.role] + EXPERIENCE_MODIFIERS[inputs.experienceBand];
  const workflowScore = getWorkflowSignal(inputs);
  const shippingScore = SHIPPING_SCENARIO_SCORES[inputs.scenarioShipping];

  return clampScore(baseRoleScore * 0.68 + workflowScore * 0.1 + shippingScore * 0.22);
}

export function calculateDimensionScores(inputs: SubmissionInputs): DimensionScore[] {
  const dimensions: Omit<DimensionScore, "weighted">[] = [
    {
      name: "AI Integration Depth",
      score: computeAiIntegrationDepth(inputs),
      weight: 0.25,
      description: "How deeply AI is embedded into the way you think, ship, and debug.",
    },
    {
      name: "Learning Velocity",
      score: computeLearningVelocity(inputs),
      weight: 0.2,
      description: "How consistently you turn curiosity into shipped understanding.",
    },
    {
      name: "Automation Mindset",
      score: computeAutomationMindset(inputs),
      weight: 0.15,
      description: "How quickly you convert repeated pain into reusable leverage.",
    },
    {
      name: "Stack Modernity",
      score: computeStackModernity(inputs.stack),
      weight: 0.1,
      description: "How current and AI-friendly your everyday tools and platforms are.",
    },
    {
      name: "Skill Resilience",
      score: computeSkillResilience(inputs),
      weight: 0.1,
      description: "How durable your problem-solving remains once AI handles the obvious work.",
    },
    {
      name: "Role Adaptability",
      score: computeRoleAdaptability(inputs),
      weight: 0.2,
      description: "How much your role and habits position you for AI-augmented leverage.",
    },
  ];

  return dimensions.map((dimension) => {
    const roundedScore = clampScore(dimension.score);
    return {
      ...dimension,
      score: roundedScore,
      weighted: Number((roundedScore * dimension.weight).toFixed(2)),
    };
  });
}

export function calculateFinalScore(
  dimensionScores: DimensionScore[],
  options: FinalScoreOptions = {}
): number {
  const { varianceSeed, enableVariance = true } = options;
  let score = dimensionScores.reduce((sum, dimension) => sum + dimension.weighted, 0);

  if (enableVariance && varianceSeed) {
    score += boundedVariance(varianceSeed);
  }

  return clampScore(score);
}

export function getCategory(score: number): string {
  const clamped = clampScore(score);
  const found = SCORE_CATEGORIES.find((category) => {
    if (category.max === 100) {
      return clamped >= category.min && clamped <= category.max;
    }
    return clamped >= category.min && clamped < category.max;
  });
  return found?.label ?? "AI-Native";
}

function buildDimensionMap(dimensionScores: DimensionScore[]): Record<string, DimensionScore> {
  return dimensionScores.reduce<Record<string, DimensionScore>>((acc, dimension) => {
    acc[dimension.name] = dimension;
    return acc;
  }, {});
}

export function buildRecommendations(
  dimensionScores: DimensionScore[],
  inputs: SubmissionInputs
): Recommendation[] {
  const weakest = [...dimensionScores].sort((a, b) => a.score - b.score).slice(0, 3);

  return weakest.map((dimension) => {
    switch (dimension.name) {
      case "AI Integration Depth":
        return {
          dimension: dimension.name,
          title: "Turn one AI use case into a weekly default",
          detail:
            inputs.aiFrequency === "Never" || inputs.aiFrequency === "Monthly"
              ? "Start with one low-risk workflow this week, such as bug triage or test drafting, and run it end to end twice."
              : "Take one repeatable workflow beyond ad hoc prompts and turn it into a documented loop with tests, docs, or review checks.",
        };
      case "Learning Velocity":
        return {
          dimension: dimension.name,
          title: "Convert learning into shipped feedback faster",
          detail:
            inputs.scenarioLearning === "Skim articles when I have spare time"
              ? "Replace one passive reading session this week with a small real experiment and write down what changed in your workflow."
              : "Keep a short build log for one AI-assisted experiment each week so lessons compound instead of resetting.",
        };
      case "Automation Mindset":
        return {
          dimension: dimension.name,
          title: "Eliminate the next recurring time drain",
          detail:
            inputs.scenarioAutomation === "Do it manually every time"
              ? "Choose one weekly paper-cut and replace it with a script, prompt template, or reusable checklist before the week ends."
              : "Take one automation you already use for yourself and package it so the rest of the team can run it without you."
        };
      case "Stack Modernity":
        return {
          dimension: dimension.name,
          title: "Modernize one part of your delivery surface",
          detail:
            "Adopt one higher-leverage layer you do not use today, such as stronger typing, infra automation, or better observability."
        };
      case "Skill Resilience":
        return {
          dimension: dimension.name,
          title: "Strengthen the judgment layer AI cannot replace",
          detail:
            "Spend more time on root-cause analysis, architecture tradeoffs, and validation discipline so AI amplifies your output without weakening your judgment."
        };
      case "Role Adaptability":
      default:
        return {
          dimension: dimension.name,
          title: "Widen the part of the system you can influence",
          detail:
            "Own one adjacent responsibility this month, such as tests, docs, incident response, or automation, so your role compounds with AI instead of narrowing around a single lane."
        };
    }
  });
}

export function deriveArchetype(
  inputs: SubmissionInputs,
  dimensionScores: DimensionScore[],
  score: number
): ArchetypeProfile {
  const dimensions = buildDimensionMap(dimensionScores);
  const aiDepth = dimensions["AI Integration Depth"]?.score ?? 0;
  const automation = dimensions["Automation Mindset"]?.score ?? 0;
  const learning = dimensions["Learning Velocity"]?.score ?? 0;
  const resilience = dimensions["Skill Resilience"]?.score ?? 0;
  const roleAdaptability = dimensions["Role Adaptability"]?.score ?? 0;

  if (
    (aiDepth >= 74 || score >= 80) &&
    automation >= 80 &&
    (inputs.aiFrequency === "Daily" || inputs.aiFrequency === "Multiple times/day")
  ) {
    return {
      name: "Workflow Hacker",
      description: "You default to systems, loops, and reusable leverage instead of solving the same problem twice.",
    };
  }

  if (learning >= 84 && score < 85) {
    return {
      name: "AI Sprinter",
      description: "You adapt quickly and pick up new workflows fast; a little more depth would move you up the ladder in a hurry.",
    };
  }

  if (resilience >= 82 && roleAdaptability >= 68) {
    return {
      name: "Systems Brain",
      description: "Your edge is judgment under ambiguity, not just tool fluency, which makes your work harder to commoditize.",
    };
  }

  if (
    (inputs.aiFrequency === "Never" || inputs.aiFrequency === "Monthly") &&
    (learning >= 48 || score < 60)
  ) {
    return {
      name: "Late Bloomer",
      description: "You have real upside, but your day-to-day habits have not fully caught up to your potential yet.",
    };
  }

  if (score >= 76) {
    return {
      name: "AI Operator",
      description: "You already combine AI with delivery habits that feel operational, reliable, and repeatable.",
    };
  }

  return {
    name: "Pragmatic Adapter",
    description: "You are building useful AI habits, and your next gains will come from consistency, confidence, and workflow depth.",
  };
}

export function deriveBadges(
  inputs: SubmissionInputs,
  dimensionScores: DimensionScore[],
  score: number
): Badge[] {
  const dimensions = buildDimensionMap(dimensionScores);
  const candidates: Array<Badge & { priority: number }> = [];

  if (inputs.aiFrequency === "Daily" || inputs.aiFrequency === "Multiple times/day") {
    candidates.push({
      label: "Daily Driver",
      detail: "AI already shows up in your regular workflow instead of sitting on the sidelines.",
      priority: 100,
    });
  }

  if ((dimensions["Automation Mindset"]?.score ?? 0) >= 82) {
    candidates.push({
      label: "Automation Instinct",
      detail: "You notice repeated drag quickly and turn it into reusable leverage.",
      priority: 95,
    });
  }

  if ((dimensions["Stack Modernity"]?.score ?? 0) >= 84) {
    candidates.push({
      label: "Stack Modernist",
      detail: "Your toolchain is already pointed toward modern, AI-friendly delivery workflows.",
      priority: 85,
    });
  }

  if ((dimensions["Learning Velocity"]?.score ?? 0) >= 84) {
    candidates.push({
      label: "Learning Loop",
      detail: "You close the gap between curiosity and execution faster than most developers do.",
      priority: 92,
    });
  }

  if (
    inputs.aiUsageDepth.includes("System design") ||
    inputs.scenarioDebugging === "Combine AI, observability, and playbooks to narrow root cause fast"
  ) {
    candidates.push({
      label: "Systems Thinker",
      detail: "You use AI to widen context and improve decisions, not just autocomplete syntax.",
      priority: 78,
    });
  }

  if (score >= 85) {
    candidates.push({
      label: "High Leverage",
      detail: "Your workflow already compounds AI, learning, and delivery habits into visible output.",
      priority: 88,
    });
  }

  return candidates
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3)
    .map((candidate) => ({
      label: candidate.label,
      detail: candidate.detail,
    }));
}

export function buildBreakdown(dimensionScores: DimensionScore[]): DimensionScore[] {
  return dimensionScores;
}

export function calculateScore(
  inputs: SubmissionInputs,
  varianceSeedOverride?: string,
  options: Omit<FinalScoreOptions, "varianceSeed"> = {}
): ScoringResult {
  const dimensionScores = calculateDimensionScores(inputs);
  const score = calculateFinalScore(dimensionScores, {
    ...options,
    varianceSeed: varianceSeedOverride ?? createVarianceSeed(inputs),
  });
  const category = getCategory(score);
  return {
    score,
    category,
    breakdown: buildBreakdown(dimensionScores),
    recommendations: buildRecommendations(dimensionScores, inputs),
    archetype: deriveArchetype(inputs, dimensionScores, score),
    badges: deriveBadges(inputs, dimensionScores, score),
  };
}
