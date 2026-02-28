"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Toast } from "@/components/toast-notification";
import { api } from "@/convex/_generated/api";
import { testFormSchema, type TestFormData } from "@/lib/schema";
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
  SITE_NAME,
} from "@/lib/constants";
import { events } from "@/lib/analytics";

const STEP_EMOJIS = ["🧑‍💻", "📅", "🛠", "🤖", "🧠", "📚", "⚡", "📈", "🛡", "🎭"];
const STEP_COLORS = [
  "from-blue-500/20",
  "from-amber-500/20",
  "from-cyan-500/20",
  "from-violet-500/20",
  "from-emerald-500/20",
  "from-orange-500/20",
  "from-yellow-500/20",
  "from-teal-500/20",
  "from-rose-500/20",
  "from-pink-500/20",
];

interface StepConfig {
  title: string;
  description: string;
  field: keyof TestFormData;
  type: "single" | "multi" | "multi-limited";
  options: readonly string[];
  maxSelect?: number;
  optional?: boolean;
}

const STEPS: StepConfig[] = [
  { title: "What's your primary role?", description: "Select the role that best describes what you do.", field: "role", type: "single", options: ROLES },
  { title: "Years of experience?", description: "How long have you been building software?", field: "experienceBand", type: "single", options: EXPERIENCE_BANDS },
  { title: "Your tech stack", description: "Pick up to 3 technologies you primarily work with.", field: "stack", type: "multi-limited", options: STACK_OPTIONS, maxSelect: 3 },
  { title: "How often do you use AI tools?", description: "Copilot, ChatGPT, Claude, Cursor, v0 — any of them.", field: "aiFrequency", type: "single", options: AI_FREQUENCY_OPTIONS },
  { title: "What do you use AI for?", description: "Select all that apply to your workflow.", field: "aiUsageDepth", type: "multi", options: AI_USAGE_DEPTH_OPTIONS },
  { title: "How fast do you learn new tech?", description: "How often do you pick up something new and ship with it?", field: "learningVelocity", type: "single", options: LEARNING_VELOCITY_OPTIONS },
  { title: "Your automation mindset", description: "When you see a repetitive task, what's your instinct?", field: "automationMindset", type: "single", options: AUTOMATION_MINDSET_OPTIONS },
  { title: "Upskilling consistency", description: "How consistently are you investing in learning?", field: "upskillingConsistency", type: "single", options: UPSKILLING_CONSISTENCY_OPTIONS },
  { title: "Skill resilience", description: "How well do your core skills hold up against AI automation?", field: "skillResilience", type: "single", options: SKILL_RESILIENCE_OPTIONS },
  { title: "Preferred perspective", description: "How should we frame your results? Skip for Balanced.", field: "preferredPerspective", type: "single", options: PERSPECTIVE_OPTIONS, optional: true },
];

function ProgressRing({ current, total }: { current: number; total: number }) {
  const progress = ((current + 1) / total);
  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="48" height="48" className="-rotate-90">
        <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="3" className="text-white/5" />
        <motion.circle
          cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="3"
          strokeLinecap="round" className="text-primary"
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
    defaultValues: { stack: [], aiUsageDepth: [] },
  });

  const step = STEPS[currentStep];
  const totalSteps = STEPS.length;
  const showKeyHint = currentStep === 0;
  const currentValue = useWatch({
    control: form.control,
    name: step.field,
  });

  useEffect(() => { events.testStarted(); }, []);

  const isStepValid = useCallback(() => {
    if (step.optional) return true;
    if (step.type === "single") return !!currentValue;
    return Array.isArray(currentValue) && currentValue.length > 0;
  }, [step, currentValue]);

  const goNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setDirection(1);
      setCurrentStep((s) => s + 1);
      events.testStepViewed(currentStep + 1);
    }
  }, [currentStep, totalSteps]);

  const goPrev = useCallback(() => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep]);

  const handleSelect = useCallback((value: string) => {
    setJustSelected(value);
    setTimeout(() => setJustSelected(null), 300);

    if (step.type === "single") {
      form.setValue(step.field, value as never);
      // Auto-advance after single select with a small delay for visual feedback
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = setTimeout(() => {
        if (currentStep < totalSteps - 1) {
          setDirection(1);
          setCurrentStep((s) => s + 1);
          events.testStepViewed(currentStep + 1);
        }
      }, 400);
    } else {
      const current = (form.getValues(step.field) as string[]) || [];
      if (current.includes(value)) {
        form.setValue(step.field, current.filter((v) => v !== value) as never);
      } else {
        if (step.maxSelect && current.length >= step.maxSelect) return;
        form.setValue(step.field, [...current, value] as never);
      }
    }
  }, [step, form, currentStep, totalSteps]);

  const isSelected = useCallback((value: string) => {
    if (step.type === "single") return currentValue === value;
    return Array.isArray(currentValue) && (currentValue as string[]).includes(value);
  }, [step, currentValue]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") {
        if (isStepValid() && currentStep < totalSteps - 1) goNext();
      } else if (e.key === "ArrowLeft" || e.key === "Backspace") {
        goPrev();
      } else if (e.key >= "1" && e.key <= "9") {
        const index = parseInt(e.key) - 1;
        if (index < step.options.length) {
          handleSelect(step.options[index]);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, handleSelect, isStepValid, step.options, currentStep, totalSteps]);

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
        learningVelocity: data.learningVelocity,
        automationMindset: data.automationMindset,
        upskillingConsistency: data.upskillingConsistency,
        skillResilience: data.skillResilience,
        preferredPerspective: data.preferredPerspective,
      });

      // Keep the loading state visible long enough to feel intentional.
      const elapsed = Date.now() - submitStart;
      if (elapsed < 2000) {
        await new Promise((resolve) => setTimeout(resolve, 2000 - elapsed));
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("latestSubmissionId", submissionId);
      }

      router.push(`/results/${submissionId}`);
    } catch (error) {
      console.error("Submission failed:", error);
      setSubmissionError(
        "We couldn't submit your assessment right now. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  // Submitting overlay with animated stages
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
          {/* Animated score preview ring */}
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="h-28 w-28"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="3" className="text-white/5" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="url(#calc-gradient)" strokeWidth="3" strokeLinecap="round" strokeDasharray="264" strokeDashoffset="66" />
                <defs>
                  <linearGradient id="calc-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="50%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold">Calculating your score</h2>
            <div className="mt-3 space-y-2">
              {["Analyzing AI integration", "Measuring learning velocity", "Computing adaptability"].map((label, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.6 }}
                  className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + i * 0.6, type: "spring" }}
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

  const answeredCount = STEPS.filter((s, i) => {
    if (i >= currentStep) return false;
    const val = form.getValues(s.field);
    if (s.type === "single") return !!val;
    return Array.isArray(val) && val.length > 0;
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
      {/* Step color accent */}
      <div className={`absolute inset-0 bg-gradient-to-br ${STEP_COLORS[currentStep]} to-transparent opacity-30 transition-all duration-700`} />

      {/* Header */}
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

            <ProgressRing current={currentStep} total={totalSteps} />

            {/* Keyboard hint */}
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

      {/* Progress bar */}
      <div className="relative z-10 h-0.5 w-full bg-white/5">
        <motion.div
          className="progress-bar h-full"
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        />
      </div>

      {/* Step content */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:py-16">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              initial={{ opacity: 0, x: direction * 50, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: direction * -50, filter: "blur(6px)" }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
            >
              <div className="mb-8">
                <motion.span
                  key={`emoji-${currentStep}`}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15, delay: 0.1 }}
                  className="mb-3 inline-block text-4xl"
                >
                  {STEP_EMOJIS[currentStep]}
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
                  className="mt-2 text-muted-foreground"
                >
                  {step.description}
                </motion.p>

                {step.type === "multi-limited" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-3 flex items-center gap-2"
                  >
                    {Array.from({ length: step.maxSelect || 3 }).map((_, i) => (
                      <motion.div
                        key={i}
                        className={`h-2.5 w-10 rounded-full transition-colors duration-300 ${
                          i < ((currentValue as string[])?.length || 0)
                            ? "bg-primary"
                            : "bg-white/8"
                        }`}
                        animate={
                          i === ((currentValue as string[])?.length || 0) - 1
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
                    ? "sm:grid-cols-2 lg:grid-cols-3"
                    : step.options.length > 4
                      ? "sm:grid-cols-2"
                      : ""
                }`}
              >
                {step.options.map((option, i) => {
                  const selected = isSelected(option);
                  const isDisabled =
                    step.type === "multi-limited" &&
                    !selected &&
                    Array.isArray(currentValue) &&
                    currentValue.length >= (step.maxSelect || Infinity);
                  const wasJustSelected = justSelected === option;
                  const keyNumber = i < 9 ? i + 1 : null;

                  return (
                    <motion.button
                      key={option}
                      type="button"
                      onClick={() => handleSelect(option)}
                      disabled={isDisabled}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 + i * 0.03 }}
                      whileHover={{ scale: isDisabled ? 1 : 1.02 }}
                      whileTap={{ scale: isDisabled ? 1 : 0.97 }}
                      className={`option-card group flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium
                        ${selected ? "selected" : "border-white/8 bg-white/[0.02]"}
                        ${isDisabled ? "cursor-not-allowed opacity-25" : "cursor-pointer"}
                        ${wasJustSelected ? "streak-flash" : ""}
                      `}
                    >
                      {/* Key number hint */}
                      {keyNumber && (
                        <span className="hidden w-4 shrink-0 text-center font-mono text-[10px] text-muted-foreground/30 sm:inline">
                          {keyNumber}
                        </span>
                      )}

                      <motion.div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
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
                      <span className="relative z-10">{option}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-10 flex items-center justify-between"
          >
            <Button
              variant="ghost"
              onClick={goPrev}
              disabled={currentStep === 0}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <div className="flex items-center gap-3">
              {/* Answered counter */}
              <span className="hidden text-xs text-muted-foreground/40 sm:inline">
                {answeredCount}/{totalSteps} answered
              </span>

              {currentStep < totalSteps - 1 ? (
                <Button
                  onClick={goNext}
                  disabled={!isStepValid()}
                  className="group gap-2 rounded-xl bg-primary/90 px-6 hover:bg-primary ripple-container"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="group gap-2 rounded-xl bg-primary/90 px-6 hover:bg-primary ripple-container"
                >
                  <Zap className="h-4 w-4" />
                  Get my score
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              )}
            </div>
          </motion.div>

          {/* Step hints */}
          <AnimatePresence>
            {step.optional && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="mt-4 text-center text-xs text-muted-foreground/40"
              >
                This step is optional — skip to default to Balanced perspective
              </motion.p>
            )}
            {step.type === "single" && !step.optional && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.8 }}
                className="mt-4 text-center text-[10px] text-muted-foreground/30"
              >
                Select an option to auto-advance
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
