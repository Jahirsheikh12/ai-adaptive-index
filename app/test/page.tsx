"use client";

import { useState, useEffect, useRef, useEffectEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "convex/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Zap,
  Keyboard,
  Orbit,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Toast } from "@/components/toast-notification";
import { api } from "@/convex/_generated/api";
import { testFormSchema, type TestFormData } from "@/lib/schema";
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
  SITE_NAME,
  SKILL_RESILIENCE_OPTIONS,
  STACK_OPTIONS,
  UPSKILLING_CONSISTENCY_OPTIONS,
  WORKFLOW_MATURITY_OPTIONS,
} from "@/lib/constants";
import { events } from "@/lib/analytics";
import { pushSubmissionHistory } from "@/lib/history";

type StepType = "single" | "multi" | "multi-limited";

interface StepConfig {
  id: string;
  title: string;
  description: string;
  field: keyof TestFormData;
  type: StepType;
  options: readonly string[];
  maxSelect?: number;
  optional?: boolean;
  emoji: string;
  accent: string;
  shouldShow?: (values: Partial<TestFormData>) => boolean;
}

const ALL_STEPS: StepConfig[] = [
  {
    id: "role",
    title: "What's your primary role?",
    description: "Start with the role that best reflects your day-to-day work.",
    field: "role",
    type: "single",
    options: ROLES,
    emoji: "🧑‍💻",
    accent: "from-blue-500/20",
  },
  {
    id: "experienceBand",
    title: "Years of experience?",
    description: "Context matters. Tell us where you are on the curve.",
    field: "experienceBand",
    type: "single",
    options: EXPERIENCE_BANDS,
    emoji: "📅",
    accent: "from-amber-500/20",
  },
  {
    id: "stack",
    title: "Your current stack",
    description: "Pick up to 3 technologies or environments that define your work.",
    field: "stack",
    type: "multi-limited",
    options: STACK_OPTIONS,
    maxSelect: 3,
    emoji: "🛠",
    accent: "from-cyan-500/20",
  },
  {
    id: "aiFrequency",
    title: "How often do you use AI tools?",
    description: "Copilot, ChatGPT, Claude, Cursor, v0. Any of them count.",
    field: "aiFrequency",
    type: "single",
    options: AI_FREQUENCY_OPTIONS,
    emoji: "🤖",
    accent: "from-violet-500/20",
  },
  {
    id: "aiAdoptionBlocker",
    title: "What is slowing adoption down?",
    description: "This only appears when your current AI usage is still early.",
    field: "aiAdoptionBlocker",
    type: "single",
    options: AI_ADOPTION_BLOCKER_OPTIONS,
    emoji: "🧱",
    accent: "from-rose-500/20",
    shouldShow: (values) =>
      values.aiFrequency === "Never" || values.aiFrequency === "Monthly",
  },
  {
    id: "aiUsageDepth",
    title: "What do you use AI for?",
    description: "Select every workflow where AI already shows up.",
    field: "aiUsageDepth",
    type: "multi",
    options: AI_USAGE_DEPTH_OPTIONS,
    emoji: "🧠",
    accent: "from-emerald-500/20",
    shouldShow: (values) => values.aiFrequency !== "Never",
  },
  {
    id: "workflowMaturity",
    title: "How embedded is AI in your workflow?",
    description: "This appears when AI is already a daily habit.",
    field: "workflowMaturity",
    type: "single",
    options: WORKFLOW_MATURITY_OPTIONS,
    emoji: "♾️",
    accent: "from-sky-500/20",
    shouldShow: (values) =>
      values.aiFrequency === "Daily" || values.aiFrequency === "Multiple times/day",
  },
  {
    id: "learningVelocity",
    title: "How fast do you learn new tech?",
    description: "How often do you turn a new idea into something shipped?",
    field: "learningVelocity",
    type: "single",
    options: LEARNING_VELOCITY_OPTIONS,
    emoji: "📚",
    accent: "from-orange-500/20",
  },
  {
    id: "automationMindset",
    title: "Your automation mindset",
    description: "When a task repeats, what is your instinct?",
    field: "automationMindset",
    type: "single",
    options: AUTOMATION_MINDSET_OPTIONS,
    emoji: "⚡",
    accent: "from-yellow-500/20",
  },
  {
    id: "upskillingConsistency",
    title: "Upskilling consistency",
    description: "How deliberately are you investing in growth?",
    field: "upskillingConsistency",
    type: "single",
    options: UPSKILLING_CONSISTENCY_OPTIONS,
    emoji: "📈",
    accent: "from-teal-500/20",
  },
  {
    id: "skillResilience",
    title: "Skill resilience",
    description: "How much of your value still depends on judgment over repetition?",
    field: "skillResilience",
    type: "single",
    options: SKILL_RESILIENCE_OPTIONS,
    emoji: "🛡",
    accent: "from-lime-500/20",
  },
  {
    id: "scenarioDebugging",
    title: "Scenario: debugging under pressure",
    description: "A production bug is live and you need clarity fast. What do you do first?",
    field: "scenarioDebugging",
    type: "single",
    options: SCENARIO_DEBUGGING_OPTIONS,
    emoji: "🧪",
    accent: "from-fuchsia-500/20",
  },
  {
    id: "scenarioShipping",
    title: "Scenario: shipping tomorrow",
    description: "You need to ship a feature quickly without causing downstream pain.",
    field: "scenarioShipping",
    type: "single",
    options: SCENARIO_SHIPPING_OPTIONS,
    emoji: "🚢",
    accent: "from-indigo-500/20",
  },
  {
    id: "scenarioAutomation",
    title: "Scenario: repeated workflow drag",
    description: "A manual task keeps eating time each week. What happens next?",
    field: "scenarioAutomation",
    type: "single",
    options: SCENARIO_AUTOMATION_OPTIONS,
    emoji: "🧰",
    accent: "from-emerald-500/20",
  },
  {
    id: "scenarioLearning",
    title: "Scenario: learning something new",
    description: "How do you usually turn a new tool or idea into real capability?",
    field: "scenarioLearning",
    type: "single",
    options: SCENARIO_LEARNING_OPTIONS,
    emoji: "🛰️",
    accent: "from-pink-500/20",
  },
  {
    id: "preferredPerspective",
    title: "Preferred perspective",
    description: "Choose the tone for your result. Skip this if you want Balanced.",
    field: "preferredPerspective",
    type: "single",
    options: PERSPECTIVE_OPTIONS,
    optional: true,
    emoji: "🎭",
    accent: "from-pink-500/20",
  },
];

function getVisibleSteps(values: Partial<TestFormData>) {
  return ALL_STEPS.filter((step) => step.shouldShow?.(values) ?? true);
}

function ProgressRing({ current, total }: { current: number; total: number }) {
  const progress = total > 0 ? (current + 1) / total : 0;
  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="48" height="48" className="-rotate-90">
        <circle
          cx="24"
          cy="24"
          r="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-white/5"
        />
        <motion.circle
          cx="24"
          cy="24"
          r="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          className="text-primary"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </svg>
      <span className="absolute text-xs font-bold">{current + 1}</span>
    </div>
  );
}

export default function TestPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [direction, setDirection] = useState(1);
  const [justSelected, setJustSelected] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const createSubmission = useMutation(api.submissions.createSubmission);

  const form = useForm<TestFormData>({
    resolver: zodResolver(testFormSchema),
    defaultValues: {
      stack: [],
      aiUsageDepth: [],
    },
  });

  const formValues = useWatch({ control: form.control });
  const visibleSteps = getVisibleSteps(formValues);
  const activeStepIndex = Math.min(currentStep, Math.max(visibleSteps.length - 1, 0));
  const step = visibleSteps[activeStepIndex];
  const totalSteps = visibleSteps.length;
  const showKeyHint = activeStepIndex === 0;
  const currentValue = step ? formValues[step.field] : undefined;

  useEffect(() => {
    events.testStarted();
  }, []);

  useEffect(() => {
    if (!step) return;
    events.testStepViewed(activeStepIndex + 1, step.id);
  }, [activeStepIndex, step]);

  useEffect(() => {
    if (formValues.aiFrequency !== "Never") return;
    if ((formValues.aiUsageDepth?.length ?? 0) > 0) {
      form.setValue("aiUsageDepth", []);
    }
  }, [form, formValues.aiFrequency, formValues.aiUsageDepth]);

  useEffect(() => {
    if (
      formValues.aiFrequency !== "Never" &&
      formValues.aiFrequency !== "Monthly" &&
      formValues.aiAdoptionBlocker
    ) {
      form.setValue("aiAdoptionBlocker", undefined);
    }

    if (
      formValues.aiFrequency !== "Daily" &&
      formValues.aiFrequency !== "Multiple times/day" &&
      formValues.workflowMaturity
    ) {
      form.setValue("workflowMaturity", undefined);
    }
  }, [form, formValues.aiAdoptionBlocker, formValues.aiFrequency, formValues.workflowMaturity]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) {
        clearTimeout(autoAdvanceTimer.current);
      }
    };
  }, []);

  const isStepValid = () => {
    if (!step) return false;
    if (step.optional) return true;
    if (step.type === "single") return !!currentValue;
    return Array.isArray(currentValue) && currentValue.length > 0;
  };

  const goNext = () => {
    if (activeStepIndex < totalSteps - 1) {
      setDirection(1);
      setCurrentStep((value) => value + 1);
    }
  };

  const goPrev = () => {
    if (activeStepIndex > 0) {
      setDirection(-1);
      setCurrentStep((value) => value - 1);
    }
  };

  const handleSelect = (value: string) => {
    if (!step) return;

    setJustSelected(value);
    window.setTimeout(() => setJustSelected(null), 300);

    if (step.type === "single") {
      form.setValue(step.field, value as never, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });

      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = setTimeout(() => {
        if (activeStepIndex < totalSteps - 1) {
          setDirection(1);
          setCurrentStep((index) => index + 1);
        }
      }, 420);
      return;
    }

    const current = ((form.getValues(step.field) as string[]) || []).slice();
    if (current.includes(value)) {
      form.setValue(
        step.field,
        current.filter((item) => item !== value) as never,
        { shouldDirty: true, shouldTouch: true, shouldValidate: true }
      );
      return;
    }

    if (step.maxSelect && current.length >= step.maxSelect) return;

    form.setValue(step.field, [...current, value] as never, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const isSelected = (value: string) => {
    if (!step) return false;
    if (step.type === "single") return currentValue === value;
    return Array.isArray(currentValue) && (currentValue as string[]).includes(value);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!step) return;

    if (event.key === "ArrowRight" || event.key === "Enter") {
      if (isStepValid() && activeStepIndex < totalSteps - 1) goNext();
    } else if (event.key === "ArrowLeft" || event.key === "Backspace") {
      goPrev();
    } else if (event.key >= "1" && event.key <= "9") {
      const index = Number.parseInt(event.key, 10) - 1;
      if (index < step.options.length) {
        handleSelect(step.options[index]);
      }
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = async () => {
    const valid = await form.trigger();
    if (!valid) return;

    setIsSubmitting(true);
    try {
      const data = form.getValues();
      const submitStart = Date.now();
      const submissionId = await createSubmission({
        role: data.role,
        experienceBand: data.experienceBand,
        stack: data.stack,
        aiFrequency: data.aiFrequency,
        aiUsageDepth: data.aiUsageDepth,
        aiAdoptionBlocker: data.aiAdoptionBlocker,
        workflowMaturity: data.workflowMaturity,
        learningVelocity: data.learningVelocity,
        automationMindset: data.automationMindset,
        upskillingConsistency: data.upskillingConsistency,
        skillResilience: data.skillResilience,
        scenarioDebugging: data.scenarioDebugging,
        scenarioShipping: data.scenarioShipping,
        scenarioAutomation: data.scenarioAutomation,
        scenarioLearning: data.scenarioLearning,
        preferredPerspective: data.preferredPerspective,
      });

      const elapsed = Date.now() - submitStart;
      if (elapsed < 2200) {
        await new Promise((resolve) => setTimeout(resolve, 2200 - elapsed));
      }

      pushSubmissionHistory(submissionId);
      router.push(`/results/${submissionId}`);
    } catch (error) {
      console.error("Submission failed:", error);
      setSubmissionError(
        "We couldn't submit your assessment right now. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="gradient-mesh absolute inset-0 opacity-40" />
        <div className="grid-bg absolute inset-0 opacity-30" />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 flex flex-col items-center gap-8 text-center"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="h-28 w-28"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-white/5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#calc-gradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="264"
                  strokeDashoffset="66"
                />
                <defs>
                  <linearGradient id="calc-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="50%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Orbit className="h-8 w-8 text-primary" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold">Calibrating your v2 profile</h2>
            <div className="mt-3 space-y-2">
              {[
                "Scoring your workflow habits",
                "Benchmarking your cohort",
                "Building your action plan",
              ].map((label, index) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.6 }}
                  className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + index * 0.6, type: "spring" }}
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  </motion.div>
                  {label}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!step) return null;

  const answeredCount = visibleSteps.filter((visibleStep, index) => {
    if (index >= activeStepIndex) return false;
    const value = form.getValues(visibleStep.field);
    if (visibleStep.type === "single") return !!value;
    return Array.isArray(value) && value.length > 0;
  }).length;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Toast
        message={submissionError || ""}
        type="error"
        visible={!!submissionError}
        onClose={() => setSubmissionError(null)}
      />
      <div className="grid-bg absolute inset-0 opacity-30" />
      <div
        className={`absolute inset-0 bg-gradient-to-br ${step.accent} to-transparent opacity-30 transition-all duration-700`}
      />

      <nav className="relative z-10">
        <div className="glass border-b border-white/5">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              {SITE_NAME}
            </Link>

            <ProgressRing current={activeStepIndex} total={totalSteps} />

            <AnimatePresence>
              {showKeyHint && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="hidden items-center gap-1.5 text-[10px] text-muted-foreground/50 sm:flex"
                >
                  <Keyboard className="h-3 w-3" />
                  <span>Use 1-9 to select, arrows to navigate</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      <div className="relative z-10 h-0.5 w-full bg-white/5">
        <motion.div
          className="progress-bar h-full"
          initial={{ width: 0 }}
          animate={{ width: `${((activeStepIndex + 1) / totalSteps) * 100}%` }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        />
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:py-16">
        <div className="w-full max-w-3xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${step.id}-${activeStepIndex}`}
              custom={direction}
              initial={{ opacity: 0, x: direction * 50, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: direction * -50, filter: "blur(6px)" }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
            >
              <div className="mb-8">
                <motion.span
                  key={`emoji-${step.id}`}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 15,
                    delay: 0.1,
                  }}
                  className="mb-3 inline-block text-4xl"
                >
                  {step.emoji}
                </motion.span>
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl"
                >
                  {step.title}
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="mt-2 max-w-2xl text-muted-foreground"
                >
                  {step.description}
                </motion.p>

                {step.optional && (
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground/50">
                    Optional
                  </p>
                )}

                {step.type === "multi-limited" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-3 flex items-center gap-2"
                  >
                    {Array.from({ length: step.maxSelect || 3 }).map((_, index) => (
                      <motion.div
                        key={index}
                        className={`h-2.5 w-10 rounded-full transition-colors duration-300 ${
                          index < ((currentValue as string[])?.length || 0)
                            ? "bg-primary"
                            : "bg-white/8"
                        }`}
                        animate={
                          index === ((currentValue as string[])?.length || 0) - 1
                            ? { scale: [1, 1.2, 1] }
                            : {}
                        }
                        transition={{ duration: 0.3 }}
                      />
                    ))}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {(currentValue as string[])?.length || 0}/{step.maxSelect} selected
                    </span>
                  </motion.div>
                )}
              </div>

              <div
                className={`grid gap-2.5 ${
                  step.options.length > 8
                    ? "sm:grid-cols-2"
                    : step.options.length > 4
                      ? "sm:grid-cols-2"
                      : ""
                }`}
              >
                {step.options.map((option, index) => {
                  const selected = isSelected(option);
                  const isDisabled =
                    step.type === "multi-limited" &&
                    !selected &&
                    Array.isArray(currentValue) &&
                    currentValue.length >= (step.maxSelect || Infinity);
                  const wasJustSelected = justSelected === option;
                  const keyNumber = index < 9 ? index + 1 : null;

                  return (
                    <motion.button
                      key={option}
                      type="button"
                      onClick={() => handleSelect(option)}
                      disabled={isDisabled}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 + index * 0.03 }}
                      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
                      whileTap={{ scale: isDisabled ? 1 : 0.97 }}
                      className={`option-card group flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium ${
                        selected ? "selected" : "border-white/8 bg-white/[0.02]"
                      } ${isDisabled ? "cursor-not-allowed opacity-25" : "cursor-pointer"} ${
                        wasJustSelected ? "streak-flash" : ""
                      }`}
                    >
                      {keyNumber && (
                        <span className="hidden w-4 shrink-0 pt-1 text-center font-mono text-[10px] text-muted-foreground/30 sm:inline">
                          {keyNumber}
                        </span>
                      )}

                      <motion.div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                          selected
                            ? "border-primary bg-primary text-white"
                            : "border-white/15"
                        }`}
                        animate={
                          wasJustSelected
                            ? { scale: [1, 1.4, 1], rotate: [0, 10, 0] }
                            : selected
                              ? { scale: 1.05 }
                              : { scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 600, damping: 15 }}
                      >
                        {selected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 500 }}
                          >
                            <Check className="h-3 w-3" />
                          </motion.div>
                        )}
                      </motion.div>
                      <span className="relative z-10 leading-relaxed">{option}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-10 flex items-center justify-between"
          >
            <Button
              variant="ghost"
              onClick={goPrev}
              disabled={activeStepIndex === 0}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-muted-foreground/40 sm:inline">
                {answeredCount}/{Math.max(totalSteps - 1, 1)} answered
              </span>

              {activeStepIndex === totalSteps - 1 ? (
                <Button
                  onClick={handleSubmit}
                  size="lg"
                  className="gap-2 rounded-xl px-6 ripple-container"
                >
                  Reveal result <Zap className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={goNext}
                  disabled={!isStepValid()}
                  size="lg"
                  className="gap-2 rounded-xl px-6 ripple-container"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
