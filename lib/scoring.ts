import {
  type AiFrequency,
  type AiUsageDepth,
  type AutomationMindset,
  type LearningVelocity,
  MODERN_STACKS,
  type Role,
  SCORE_CATEGORIES,
  type SkillResilience,
  type Stack,
  type UpskillingConsistency,
} from "./constants";

export interface SubmissionInputs {
  role: Role;
  experienceBand: string;
  stack: Stack[];
  aiFrequency: AiFrequency;
  aiUsageDepth: AiUsageDepth[];
  learningVelocity: LearningVelocity;
  automationMindset: AutomationMindset;
  upskillingConsistency: UpskillingConsistency;
  skillResilience: SkillResilience;
  preferredPerspective?: string;
}

export interface DimensionScore {
  name: string;
  score: number;
  weight: number;
  weighted: number;
  description: string;
}

export interface ScoringResult {
  score: number;
  category: string;
  breakdown: DimensionScore[];
}

interface FinalScoreOptions {
  varianceSeed?: string;
  enableVariance?: boolean;
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return hash;
}

function boundedVariance(seed: string): number {
  const hash = simpleHash(seed);
  return (Math.abs(hash) % 7) - 3; // -3 ... +3
}

function createVarianceSeed(inputs: SubmissionInputs): string {
  return JSON.stringify({
    ...inputs,
    aiUsageDepth: [...inputs.aiUsageDepth].sort(),
    stack: [...inputs.stack].sort(),
  });
}

function computeAiIntegrationDepth(
  aiFrequency: AiFrequency,
  aiUsageDepth: AiUsageDepth[]
): number {
  const frequencyScores: Record<AiFrequency, number> = {
    Never: 0,
    Monthly: 25,
    Weekly: 50,
    Daily: 75,
    "Multiple times/day": 100,
  };

  const frequencyScore = frequencyScores[aiFrequency];
  const depthScore = Math.min((aiUsageDepth.length / 9) * 100, 100);
  return frequencyScore * 0.6 + depthScore * 0.4;
}

function computeLearningVelocity(
  learningVelocity: LearningVelocity,
  upskillingConsistency: UpskillingConsistency
): number {
  const velocityScores: Record<LearningVelocity, number> = {
    Rarely: 10,
    Sometimes: 30,
    Monthly: 50,
    Weekly: 75,
    Daily: 100,
  };

  const upskillingScores: Record<UpskillingConsistency, number> = {
    "Not currently": 10,
    Occasionally: 50,
    Regularly: 100,
  };

  return velocityScores[learningVelocity] * 0.65 + upskillingScores[upskillingConsistency] * 0.35;
}

function computeAutomationMindset(automationMindset: AutomationMindset): number {
  const scores: Record<AutomationMindset, number> = {
    Avoid: 10,
    Neutral: 35,
    "When needed": 65,
    "Actively automate": 100,
  };
  return scores[automationMindset];
}

function computeStackModernity(stack: Stack[]): number {
  if (stack.length === 0) return 30;
  const modernCount = stack.filter((item) => MODERN_STACKS.includes(item)).length;
  return Math.round((modernCount / stack.length) * 100);
}

function computeSkillResilience(skillResilience: SkillResilience): number {
  const scores: Record<SkillResilience, number> = {
    Low: 20,
    Medium: 55,
    High: 90,
  };
  return scores[skillResilience];
}

function computeRoleAdaptability(role: Role, experienceBand: string): number {
  const roleScores: Record<Role, number> = {
    Frontend: 65,
    Backend: 60,
    Fullstack: 70,
    Mobile: 55,
    "DevOps/SRE": 75,
    "Data/ML": 85,
    Security: 60,
    QA: 50,
    "Student/Entry-level": 70,
    Other: 55,
  };

  const expModifiers: Record<string, number> = {
    "0–1": -5,
    "1–3": 0,
    "3–5": 10,
    "5–8": 5,
    "8+": -5,
  };

  return clampScore(roleScores[role] + (expModifiers[experienceBand] ?? 0));
}

export function calculateDimensionScores(inputs: SubmissionInputs): DimensionScore[] {
  const dimensions: Omit<DimensionScore, "weighted">[] = [
    {
      name: "AI Integration Depth",
      score: computeAiIntegrationDepth(inputs.aiFrequency, inputs.aiUsageDepth),
      weight: 0.25,
      description: "How deeply you use AI tools in your workflow",
    },
    {
      name: "Learning Velocity",
      score: computeLearningVelocity(inputs.learningVelocity, inputs.upskillingConsistency),
      weight: 0.2,
      description: "How quickly and consistently you learn new tech",
    },
    {
      name: "Automation Mindset",
      score: computeAutomationMindset(inputs.automationMindset),
      weight: 0.15,
      description: "Your inclination to automate repetitive work",
    },
    {
      name: "Stack Modernity",
      score: computeStackModernity(inputs.stack),
      weight: 0.1,
      description: "How modern and AI-compatible your tech stack is",
    },
    {
      name: "Skill Resilience",
      score: computeSkillResilience(inputs.skillResilience),
      weight: 0.1,
      description: "How well your skills hold up against automation",
    },
    {
      name: "Role Adaptability",
      score: computeRoleAdaptability(inputs.role, inputs.experienceBand),
      weight: 0.2,
      description: "How adaptable your role is to AI augmentation",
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

export function buildBreakdown(
  dimensionScores: DimensionScore[],
  score: number,
  category: string
): DimensionScore[] {
  void score;
  void category;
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
    breakdown: buildBreakdown(dimensionScores, score, category),
  };
}
