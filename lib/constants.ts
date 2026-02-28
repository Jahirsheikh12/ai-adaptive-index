export const ROLES = [
  "Frontend",
  "Backend",
  "Fullstack",
  "Mobile",
  "DevOps/SRE",
  "Data/ML",
  "Security",
  "QA",
  "Student/Entry-level",
  "Other",
] as const;

export type Role = (typeof ROLES)[number];

export const EXPERIENCE_BANDS = [
  "0–1",
  "1–3",
  "3–5",
  "5–8",
  "8+",
] as const;

export type ExperienceBand = (typeof EXPERIENCE_BANDS)[number];

export const STACK_OPTIONS = [
  "React",
  "Next.js",
  "Vue",
  "Angular",
  "Svelte",
  "Node.js",
  "Python",
  "Go",
  "Rust",
  "Java/Kotlin",
  "C#/.NET",
  "Ruby",
  "PHP",
  "Swift/iOS",
  "Flutter/Dart",
  "TypeScript",
  "GraphQL",
  "Docker/K8s",
  "AWS",
  "GCP/Azure",
  "Terraform/IaC",
  "PostgreSQL",
  "MongoDB",
  "Redis",
] as const;

export type Stack = (typeof STACK_OPTIONS)[number];

export const AI_FREQUENCY_OPTIONS = [
  "Never",
  "Monthly",
  "Weekly",
  "Daily",
  "Multiple times/day",
] as const;

export type AiFrequency = (typeof AI_FREQUENCY_OPTIONS)[number];

export const AI_USAGE_DEPTH_OPTIONS = [
  "Debugging",
  "Refactoring",
  "Tests",
  "System design",
  "Codegen",
  "DevOps",
  "Docs",
  "Code review",
  "Learning",
] as const;

export type AiUsageDepth = (typeof AI_USAGE_DEPTH_OPTIONS)[number];

export const LEARNING_VELOCITY_OPTIONS = [
  "Rarely",
  "Sometimes",
  "Monthly",
  "Weekly",
  "Daily",
] as const;

export type LearningVelocity = (typeof LEARNING_VELOCITY_OPTIONS)[number];

export const AUTOMATION_MINDSET_OPTIONS = [
  "Avoid",
  "Neutral",
  "When needed",
  "Actively automate",
] as const;

export type AutomationMindset = (typeof AUTOMATION_MINDSET_OPTIONS)[number];

export const UPSKILLING_CONSISTENCY_OPTIONS = [
  "Not currently",
  "Occasionally",
  "Regularly",
] as const;

export type UpskillingConsistency =
  (typeof UPSKILLING_CONSISTENCY_OPTIONS)[number];

export const SKILL_RESILIENCE_OPTIONS = ["Low", "Medium", "High"] as const;

export type SkillResilience = (typeof SKILL_RESILIENCE_OPTIONS)[number];

export const PERSPECTIVE_OPTIONS = [
  "Balanced",
  "Optimistic",
  "Realist",
  "Brutal",
  "Corporate",
  "Meme",
] as const;

export type Perspective = (typeof PERSPECTIVE_OPTIONS)[number];

export const POLL_OPTIONS = [
  "Mostly augment developers",
  "Mostly replace junior roles",
  "Restructure teams significantly",
  "Overhyped / minimal impact",
  "Unsure / too early to tell",
] as const;

export type PollAnswer = (typeof POLL_OPTIONS)[number];

export const SCORE_CATEGORIES = [
  { min: 0, max: 40, label: "Emerging Adapter" },
  { min: 40, max: 60, label: "AI-Aware" },
  { min: 60, max: 75, label: "Leverage Ready" },
  { min: 75, max: 90, label: "AI-Integrated" },
  { min: 90, max: 100, label: "AI-Native" },
] as const;

export const SCORE_BUCKETS = [
  {
    key: "emerging",
    label: "0-40",
    shortLabel: "Emerging",
    min: 0,
    max: 40,
  },
  {
    key: "aware",
    label: "40-60",
    shortLabel: "Aware",
    min: 40,
    max: 60,
  },
  {
    key: "ready",
    label: "60-75",
    shortLabel: "Ready",
    min: 60,
    max: 75,
  },
  {
    key: "integrated",
    label: "75-90",
    shortLabel: "Integrated",
    min: 75,
    max: 90,
  },
  {
    key: "native",
    label: "90-100",
    shortLabel: "Native",
    min: 90,
    max: 101,
  },
] as const;

export type ScoreBucketKey = (typeof SCORE_BUCKETS)[number]["key"];

// Modern stack items get higher scores
export const MODERN_STACKS: readonly string[] = [
  "React",
  "Next.js",
  "Svelte",
  "Go",
  "Rust",
  "TypeScript",
  "Docker/K8s",
  "Terraform/IaC",
  "Flutter/Dart",
];

export const SITE_NAME = "AI Adaptability Index";
export const SITE_DESCRIPTION =
  "Discover how well-positioned you are for the AI-augmented future of software development. A thought experiment by Jahir.";
export const CREATOR_NAME = "Jahir";
export const CREATOR_X = "https://x.com/jahaborr";
export const CREATOR_GITHUB = "https://github.com/Jahir007";
export const CREATOR_LINKEDIN = "https://linkedin.com/in/jahirsheikh";
