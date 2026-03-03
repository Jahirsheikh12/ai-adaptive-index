"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { Suspense, useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import {
  Share2,
  Copy,
  ThumbsDown,
  ExternalLink,
  ArrowLeft,
  BarChart3,
  Sparkles,
  Zap,
  RotateCcw,
  ChevronDown,
  PartyPopper,
  Trophy,
  Swords,
  TrendingUp,
  ShieldCheck,
  Radar,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { ClientErrorBoundary } from "@/components/client-error-boundary";
import { getVerdict } from "@/lib/perspectives";
import {
  BENCHMARK_MIN_COHORT_SIZE,
  POLL_OPTIONS,
  PERSPECTIVE_OPTIONS,
  SITE_NAME,
  CREATOR_NAME,
  type Perspective,
} from "@/lib/constants";
import { events } from "@/lib/analytics";
import { Confetti, ScoreParticles } from "@/components/confetti";
import { Toast } from "@/components/toast-notification";
import { MagneticButton } from "@/components/magnetic-button";
import { getPreviousSubmissionId, pushSubmissionHistory } from "@/lib/history";

function useAnimatedCounter(value: number, duration = 2000) {
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: duration / 1000,
      ease: [0.25, 0.46, 0.45, 0.94],
    });
    const unsubscribe = rounded.on("change", (v) => setDisplay(v));
    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [value, duration, motionValue, rounded]);

  return display;
}

function toTopPercentile(percentile: number) {
  return Math.max(1, 100 - percentile + 1);
}

function formatAverageDelta(score: number, average: number | null, label: string) {
  if (average === null) {
    return `Not enough ${label} data yet`;
  }

  const delta = score - average;
  if (delta === 0) return `Right on the ${label} average`;
  if (delta > 0) return `${delta} points above the ${label} average`;
  return `${Math.abs(delta)} points below the ${label} average`;
}

function extractSubmissionId(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/\/results\/([^/?#]+)/);
  if (match?.[1]) return match[1];
  return trimmed;
}

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const animatedScore = useAnimatedCounter(score, 2200);

  const getGradientId = (value: number) => {
    if (value >= 90) return "emerald";
    if (value >= 75) return "blue";
    if (value >= 60) return "cyan";
    if (value >= 40) return "amber";
    return "orange";
  };

  return (
    <div className="score-ring-animated relative inline-flex items-center justify-center">
      <svg width="200" height="200" className="-rotate-90">
        <defs>
          <linearGradient id="emerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="blue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
          <linearGradient id="cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
          <linearGradient id="amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id="orange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r="58"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-white/5"
        />
        <motion.circle
          cx="100"
          cy="100"
          r="58"
          fill="none"
          stroke={`url(#${getGradientId(score)})`}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{
            duration: 2.2,
            ease: [0.25, 0.46, 0.45, 0.94],
            delay: 0.5,
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className="text-6xl font-extrabold tabular-nums"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.6, type: "spring", stiffness: 200 }}
        >
          {animatedScore}
        </motion.span>
        <motion.span
          className="text-xs text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
        >
          / 100
        </motion.span>
      </div>
    </div>
  );
}

function PerspectiveChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative rounded-full px-4 py-2 text-xs font-medium transition-all ${
        active
          ? "text-primary-foreground"
          : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
      }`}
    >
      {active && (
        <motion.div
          layoutId="perspective-bg"
          className="absolute inset-0 rounded-full bg-primary"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative z-10">{label}</span>
    </button>
  );
}

function getCategoryEmoji(category: string) {
  const map: Record<string, string> = {
    "Emerging Adapter": "🌱",
    "AI-Aware": "👁",
    "Leverage Ready": "🔧",
    "AI-Integrated": "⚡",
    "AI-Native": "🚀",
  };
  return map[category] || "✨";
}

function PollResultsSummary() {
  const insights = useQuery(api.insights.getInsights, {});

  if (insights === undefined) {
    return (
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Loading live poll snapshot...
      </p>
    );
  }

  const pollResults = Object.entries(insights.pollResults)
    .map(([label, votes]) => ({ label, votes }))
    .sort((a, b) => b.votes - a.votes);
  const totalPollVotes = pollResults.reduce((sum, item) => sum + item.votes, 0);

  if (pollResults.length === 0) {
    return (
      <p className="mt-4 text-center text-xs text-muted-foreground">
        No poll votes yet. Be the first to weigh in.
      </p>
    );
  }

  return (
    <>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        Live poll snapshot from all submissions ({totalPollVotes} votes)
      </p>
      <div className="mt-5 space-y-3">
        {pollResults.map((item) => {
          const percentage =
            totalPollVotes > 0 ? Math.round((item.votes / totalPollVotes) * 100) : 0;

          return (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-mono text-foreground/80">{percentage}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/6">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary/80 to-chart-2/80"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Full breakdown on the{" "}
        <Link
          href="/insights"
          className="text-primary underline-offset-2 hover:underline"
        >
          insights page
        </Link>
        .
      </p>
    </>
  );
}

function ResultsPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const submissionId = params.submissionId as string;
  const compareId = searchParams.get("compare");

  const submission = useQuery(api.submissions.getSubmission, {
    id: submissionId as Id<"submissions">,
  });
  const benchmark = useQuery(api.submissions.getSubmissionBenchmark, {
    id: submissionId as Id<"submissions">,
  });
  const submitVote = useMutation(api.polls.submitPollVote);

  const [selectedPerspective, setSelectedPerspective] = useState<Perspective | null>(null);
  const [showPoll, setShowPoll] = useState(false);
  const [selectedPollAnswer, setSelectedPollAnswer] = useState<string | null>(null);
  const [pollSubmitted, setPollSubmitted] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [revealPhase, setRevealPhase] = useState(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showConnectionHint, setShowConnectionHint] = useState(false);
  const [compareInput, setCompareInput] = useState(compareId ?? "");
  const benchmarkTrackedRef = useRef(false);
  const actionPlanTrackedRef = useRef(false);
  const previousSubmissionId =
    typeof window === "undefined" ? null : getPreviousSubmissionId(submissionId);

  const previousSubmission = useQuery(
    api.submissions.getSubmission,
    previousSubmissionId ? { id: previousSubmissionId as Id<"submissions"> } : "skip"
  );
  const compareSubmission = useQuery(
    api.submissions.getSubmission,
    compareId && compareId !== submissionId
      ? { id: compareId as Id<"submissions"> }
      : "skip"
  );

  useEffect(() => {
    if (!submission) return;

    events.resultViewed(submissionId, submission.score);
    if (typeof window !== "undefined") {
      pushSubmissionHistory(submissionId);
      const completionKey = `test_completed:${submissionId}`;
      if (!sessionStorage.getItem(completionKey)) {
        events.testCompleted(submission.score, submission.category);
        sessionStorage.setItem(completionKey, "1");
      }
    }

    const t1 = setTimeout(() => setRevealPhase(2), 800);
    const t2 = setTimeout(() => {
      setRevealPhase(3);
      if (submission.score >= 60) setShowConfetti(true);
    }, 2500);
    const t3 = setTimeout(() => setShowConfetti(false), 5500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [submission, submissionId]);

  useEffect(() => {
    if (submission !== undefined) return;
    const timer = setTimeout(() => setShowConnectionHint(true), 8000);
    return () => clearTimeout(timer);
  }, [submission]);

  useEffect(() => {
    if (!benchmark || benchmarkTrackedRef.current) return;
    events.benchmarkViewed();
    benchmarkTrackedRef.current = true;
  }, [benchmark]);

  useEffect(() => {
    if (!submission || actionPlanTrackedRef.current || revealPhase < 3) return;
    events.actionPlanViewed();
    actionPlanTrackedRef.current = true;
  }, [revealPhase, submission]);

  useEffect(() => {
    if (!submission || !previousSubmission || previousSubmission === null) return;
    events.retakeDetected(submission.score - previousSubmission.score);
  }, [previousSubmission, submission]);

  useEffect(() => {
    if (!compareId || compareId === submissionId) return;
    events.compareOpened();
  }, [compareId, submissionId]);

  const handleCopy = useCallback(() => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setToastMsg("Link copied to clipboard!");
    events.copyLinkClicked();
    if (compareId) {
      events.compareShared();
    }
  }, [compareId]);

  const handleShareX = useCallback(() => {
    if (!submission || typeof window === "undefined") return;

    const topPercentile = benchmark
      ? `top ${toTopPercentile(benchmark.overallPercentile)}% overall`
      : submission.category;
    const shareText = `I scored ${submission.score}/100 on the AI Adaptability Index. ${submission.archetype.name}, ${topPercentile}. How AI-ready is your dev workflow?`;
    const url = window.location.href;
    events.shareClicked("x");
    if (compareId) {
      events.compareShared();
    }
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
      "_blank"
    );
  }, [benchmark, compareId, submission]);

  const handleCompareApply = useCallback(() => {
    const candidate = extractSubmissionId(compareInput);
    if (!candidate) {
      setToastMsg("Paste a result link or submission ID first.");
      return;
    }

    if (candidate === submissionId) {
      router.replace(`/results/${submissionId}`);
      setToastMsg("Compare mode cleared.");
      return;
    }

    router.replace(`/results/${submissionId}?compare=${candidate}`);
  }, [compareInput, router, submissionId]);

  const handlePollSubmit = async () => {
    if (!selectedPollAnswer) return;
    try {
      await submitVote({
        submissionId: submissionId as Id<"submissions">,
        answer: selectedPollAnswer,
      });
      setPollSubmitted(true);
      setVoteError(null);
      events.pollSubmitted(selectedPollAnswer);
      setToastMsg("Vote submitted! Thanks for sharing your opinion.");
    } catch (error) {
      setVoteError(error instanceof Error ? error.message : "Failed to submit vote");
    }
  };

  const deltaSummary = useMemo(() => {
    if (!submission || !previousSubmission || previousSubmission === null) return null;

    const previousBreakdown = Object.fromEntries(
      previousSubmission.breakdown.map((item) => [item.name, item.score])
    );
    const topChanges = submission.breakdown
      .map((item) => ({
        name: item.name,
        delta: item.score - (previousBreakdown[item.name] ?? 0),
      }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, 3);

    return {
      scoreDelta: submission.score - previousSubmission.score,
      categoryChanged: submission.category !== previousSubmission.category,
      topChanges,
    };
  }, [previousSubmission, submission]);

  const compareRows = useMemo(() => {
    if (!submission || !compareSubmission || compareSubmission === null) return [];
    const compareBreakdown = Object.fromEntries(
      compareSubmission.breakdown.map((item) => [item.name, item.score])
    );
    return submission.breakdown.map((item) => ({
      name: item.name,
      current: item.score,
      other: compareBreakdown[item.name] ?? 0,
      delta: item.score - (compareBreakdown[item.name] ?? 0),
    }));
  }, [compareSubmission, submission]);

  if (submission === undefined) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="gradient-mesh absolute inset-0 opacity-30" />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Sparkles className="h-10 w-10 text-primary" />
          </motion.div>
          <p className="text-sm text-muted-foreground">Loading your results...</p>
          {showConnectionHint && (
            <div className="max-w-xs text-center">
              <p className="text-xs text-muted-foreground/70">
                Still connecting to data. Please verify your Convex dev server is running.
              </p>
              <Button
                className="mt-3"
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  if (submission === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Result not found</h1>
          <p className="mt-2 text-muted-foreground">This submission doesn&apos;t exist.</p>
          <Link href="/test" className="mt-6 inline-block">
            <Button className="gap-2 rounded-xl">
              <Zap className="h-4 w-4" /> Take the test
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const hasPollVote = pollSubmitted || submission.hasPollVote;
  const activePerspective =
    selectedPerspective ??
    (submission.preferredPerspective as Perspective | undefined) ??
    "Balanced";
  const verdict = getVerdict(submission.score, submission.category, activePerspective);
  const overallTopPercentile = benchmark
    ? toTopPercentile(benchmark.overallPercentile)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <Confetti active={showConfetti} />
      <Toast
        message={toastMsg || ""}
        visible={!!toastMsg}
        onClose={() => setToastMsg(null)}
      />
      <ScoreParticles score={submission.score} />

      <div className="gradient-mesh absolute inset-0 opacity-20" />
      <div className="grid-bg absolute inset-0 opacity-30" />

      <nav className="relative z-10">
        <div className="glass border-b border-white/5">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              {SITE_NAME}
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/insights">
                <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                  <BarChart3 className="h-4 w-4" /> Insights
                </Button>
              </Link>
              <Link href="/test">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 rounded-xl border-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Retake
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="glass-card rounded-[32px] p-8 text-center lg:text-left">
            <div className="flex justify-center lg:justify-start">
              <ScoreRing score={submission.score} />
            </div>

            <AnimatePresence>
              {revealPhase >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.div
                    className="category-badge mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-white/5 px-5 py-2.5 lg:mx-0"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                  >
                    <motion.span
                      className="text-xl"
                      animate={{ rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                    >
                      {getCategoryEmoji(submission.category)}
                    </motion.span>
                    <span className="text-lg font-bold">{submission.category}</span>
                  </motion.div>

                  <p className="mt-3 text-sm text-muted-foreground">
                    Your AI Adaptability Index
                  </p>

                  <div className="mt-6 rounded-3xl border border-white/8 bg-white/[0.03] p-6 text-left">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                      <Radar className="h-3.5 w-3.5" />
                      Archetype
                    </div>
                    <h2 className="text-2xl font-bold">{submission.archetype.name}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {submission.archetype.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {submission.badges.map((badge) => (
                        <span
                          key={badge.label}
                          className="rounded-full border border-white/8 bg-white/[0.04] px-3 py-1.5 text-xs font-medium"
                          title={badge.detail}
                        >
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {revealPhase >= 3 && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="space-y-5"
              >
                <div className="glass-card rounded-[28px] p-7">
                  <div className="mb-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                    Benchmark snapshot
                  </div>
                  {benchmark ? (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                          Overall rank
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-3xl font-bold">
                            Top {overallTopPercentile}%
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {formatAverageDelta(submission.score, benchmark.overallAverage, "overall")}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                          Role cohort
                        </div>
                        <div className="mt-2 text-3xl font-bold">
                          {benchmark.roleCount >= BENCHMARK_MIN_COHORT_SIZE &&
                          benchmark.rolePercentile !== null
                            ? `Top ${toTopPercentile(benchmark.rolePercentile)}%`
                            : "Small cohort"}
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {benchmark.roleCount >= BENCHMARK_MIN_COHORT_SIZE
                            ? formatAverageDelta(submission.score, benchmark.roleAverage, "role")
                            : "Need a few more comparable submissions before this role ranking becomes trustworthy."}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                          Experience cohort
                        </div>
                        <div className="mt-2 text-3xl font-bold">
                          {benchmark.experienceCount >= BENCHMARK_MIN_COHORT_SIZE &&
                          benchmark.experiencePercentile !== null
                            ? `Top ${toTopPercentile(benchmark.experiencePercentile)}%`
                            : "Small cohort"}
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {benchmark.experienceCount >= BENCHMARK_MIN_COHORT_SIZE
                            ? formatAverageDelta(
                                submission.score,
                                benchmark.experienceAverage,
                                "experience"
                              )
                            : "Need a few more peers in this experience band before this ranking becomes trustworthy."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Loading benchmark data...</p>
                  )}
                </div>

                {deltaSummary && (
                  <div className="glass-card rounded-[28px] p-7">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Retake delta
                    </div>
                    <div className="flex items-end gap-3">
                      <span className="text-4xl font-bold tabular-nums">
                        {deltaSummary.scoreDelta >= 0 ? "+" : ""}
                        {deltaSummary.scoreDelta}
                      </span>
                      <span className="pb-1 text-sm text-muted-foreground">
                        since your previous result
                      </span>
                    </div>
                    <div className="mt-4 space-y-2">
                      {deltaSummary.topChanges.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm"
                        >
                          <span>{item.name}</span>
                          <span
                            className={`font-mono ${
                              item.delta > 0
                                ? "text-emerald-400"
                                : item.delta < 0
                                  ? "text-amber-300"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {item.delta >= 0 ? "+" : ""}
                            {item.delta}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {revealPhase >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              <div className="flex flex-wrap items-center justify-center gap-1 rounded-2xl bg-white/[0.03] p-1.5">
                {PERSPECTIVE_OPTIONS.map((perspective) => (
                  <PerspectiveChip
                    key={perspective}
                    label={perspective}
                    active={activePerspective === perspective}
                    onClick={() => {
                      setSelectedPerspective(perspective);
                      events.perspectiveSwitched(perspective);
                    }}
                  />
                ))}
              </div>

              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="space-y-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePerspective}
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="glass-card rounded-[28px] p-8"
                    >
                      <div className="mb-1 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                        {activePerspective} perspective
                      </div>
                      <h3 className="text-2xl font-bold">{verdict.shortHeadline}</h3>
                      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                        {verdict.verdictParagraph}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="glass-card rounded-[28px] p-8">
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Your fastest improvement paths
                    </div>
                    <div className="space-y-3">
                      {submission.recommendations.map((recommendation, index) => (
                        <motion.div
                          key={recommendation.title}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          className="rounded-2xl border border-white/8 bg-white/[0.03] p-4"
                        >
                          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                            {recommendation.dimension}
                          </div>
                          <h4 className="mt-2 font-semibold">{recommendation.title}</h4>
                          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {recommendation.detail}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card rounded-[28px] p-8">
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                      <Swords className="h-3.5 w-3.5" />
                      Compare with a friend
                    </div>
                    <p className="mb-4 text-sm text-muted-foreground">
                      Paste another result link or ID to compare strengths, gaps, and score deltas side by side.
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Input
                        value={compareInput}
                        onChange={(event) => setCompareInput(event.target.value)}
                        placeholder="Paste a result link or submission ID"
                        className="h-11 rounded-2xl border-white/10 bg-white/[0.02]"
                      />
                      <Button
                        onClick={handleCompareApply}
                        className="h-11 rounded-2xl px-5"
                        variant="outline"
                      >
                        <Search className="mr-2 h-4 w-4" />
                        Compare
                      </Button>
                    </div>

                    {compareId && compareSubmission === null && (
                      <p className="mt-3 text-sm text-amber-300">
                        Could not find that comparison result.
                      </p>
                    )}

                    {compareSubmission && compareSubmission !== null && (
                      <div className="mt-6 space-y-3">
                        <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                          <p className="text-sm text-muted-foreground">
                            Compare mode is active for these two result cards.
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-xl"
                            onClick={() => {
                              router.replace(`/results/${submissionId}`);
                              setCompareInput("");
                            }}
                          >
                            Clear compare
                          </Button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                              You
                            </div>
                            <div className="mt-2 text-3xl font-bold">{submission.score}</div>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {submission.archetype.name}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                              Compare target
                            </div>
                            <div className="mt-2 text-3xl font-bold">
                              {compareSubmission.score}
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {compareSubmission.archetype.name}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-4">
                          <div className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-primary/60">
                            Breakdown delta
                          </div>
                          <div className="space-y-3">
                            {compareRows.map((row) => (
                              <div key={row.name}>
                                <div className="mb-1 flex items-center justify-between text-sm">
                                  <span>{row.name}</span>
                                  <span className="font-mono text-xs">
                                    {row.current} vs {row.other}
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                                  <motion.div
                                    className={`h-full rounded-full ${
                                      row.delta >= 0
                                        ? "bg-gradient-to-r from-emerald-400 to-cyan-400"
                                        : "bg-gradient-to-r from-amber-400 to-rose-400"
                                    }`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.max(Math.abs(row.delta) * 4, 6)}%` }}
                                    transition={{ duration: 0.5 }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="glass-card rounded-[28px] p-8">
                    <button
                      onClick={() => setShowBreakdown((value) => !value)}
                      className="group flex w-full items-center justify-between text-left"
                    >
                      <div>
                        <div className="text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                          Score breakdown
                        </div>
                        <h3 className="mt-2 text-xl font-bold">
                          What lifted your score and what held it back
                        </h3>
                      </div>
                      <motion.div
                        animate={{ rotate: showBreakdown ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      </motion.div>
                    </button>

                    <AnimatePresence>
                      {showBreakdown && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-5 space-y-3">
                            {submission.breakdown.map((dimension, index) => (
                              <motion.div
                                key={dimension.name}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.08 }}
                                className="rounded-2xl border border-white/8 bg-white/[0.03] p-5"
                              >
                                <div className="mb-3 flex items-center justify-between">
                                  <div>
                                    <span className="text-sm font-semibold">
                                      {dimension.name}
                                    </span>
                                    <span className="ml-2 rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                      {Math.round(dimension.weight * 100)}%
                                    </span>
                                  </div>
                                  <span className="font-mono text-lg font-bold text-primary">
                                    {dimension.score}
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                                  <motion.div
                                    className="h-full rounded-full bg-gradient-to-r from-primary/80 to-primary"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${dimension.score}%` }}
                                    transition={{
                                      duration: 0.8,
                                      ease: "easeOut",
                                      delay: 0.2 + index * 0.06,
                                    }}
                                  />
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground/60">
                                  {dimension.description}
                                </p>
                              </motion.div>
                            ))}
                          </div>

                          <div className="mt-4 rounded-2xl bg-white/[0.02] p-5 text-xs leading-relaxed text-muted-foreground/50">
                            <strong className="text-muted-foreground/70">How it works:</strong>{" "}
                            each dimension is scored 0-100, weighted, summed, and lightly varied
                            with deterministic ±3 noise so identical habits still feel less robotic.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="glass-card rounded-[28px] p-8">
                    <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
                      <Trophy className="h-3.5 w-3.5" />
                      Share your result
                    </div>
                    <div className="mb-5 rounded-3xl border border-white/8 bg-white/[0.03] p-5">
                      <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/50">
                        Suggested share angle
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {benchmark
                          ? `You landed in ${submission.category}, your archetype is ${submission.archetype.name}, and you rank in the top ${overallTopPercentile}% overall.`
                          : `You landed in ${submission.category} with the ${submission.archetype.name} archetype.`}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <MagneticButton className="flex-1" strength={0.2}>
                        <Button
                          onClick={handleShareX}
                          variant="outline"
                          className="w-full gap-2 rounded-xl border-white/10 hover:bg-white/5 ripple-container"
                        >
                          <ExternalLink className="h-4 w-4" /> Share on X
                        </Button>
                      </MagneticButton>
                      <MagneticButton className="flex-1" strength={0.2}>
                        <Button
                          onClick={handleCopy}
                          variant="outline"
                          className="w-full gap-2 rounded-xl border-white/10 hover:bg-white/5 ripple-container"
                        >
                          <Copy className="h-4 w-4" /> Copy link
                        </Button>
                      </MagneticButton>
                    </div>
                  </div>

                  <div>
                    {!showPoll && !hasPollVote ? (
                      <motion.button
                        onClick={() => {
                          setShowPoll(true);
                          events.pollOpened();
                        }}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-5 text-sm text-muted-foreground transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
                      >
                        <ThumbsDown className="h-4 w-4 transition-transform group-hover:-rotate-12" />
                        <span>
                          Disagree with your score?{" "}
                          <span className="font-medium text-primary">Share your take</span>
                        </span>
                      </motion.button>
                    ) : hasPollVote ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="glass-card rounded-2xl p-6"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
                          className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10"
                        >
                          <PartyPopper className="h-6 w-6 text-emerald-400" />
                        </motion.div>
                        <p className="text-center font-semibold">Thanks for voting!</p>
                        <ClientErrorBoundary
                          fallback={
                            <p className="mt-4 text-center text-xs text-muted-foreground">
                              Live poll snapshot is temporarily unavailable. You can still view the
                              rest of your result and revisit the insights page once aggregate data
                              recovers.
                            </p>
                          }
                        >
                          <PollResultsSummary />
                        </ClientErrorBoundary>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card rounded-2xl p-6"
                      >
                        <h4 className="mb-1 text-lg font-bold">Quick poll</h4>
                        <p className="mb-5 text-sm text-muted-foreground">
                          What do you think AI will do to developer roles?
                        </p>
                        <div className="space-y-2">
                          {POLL_OPTIONS.map((option) => (
                            <motion.button
                              key={option}
                              onClick={() => setSelectedPollAnswer(option)}
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              className={`option-card flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm ${
                                selectedPollAnswer === option
                                  ? "selected"
                                  : "border-white/8"
                              }`}
                            >
                              <div
                                className={`h-4 w-4 shrink-0 rounded-full border-2 transition-all ${
                                  selectedPollAnswer === option
                                    ? "border-primary bg-primary shadow-lg shadow-primary/30"
                                    : "border-white/20"
                                }`}
                              />
                              <span className="relative z-10">{option}</span>
                            </motion.button>
                          ))}
                        </div>
                        {voteError && (
                          <p className="mt-3 text-xs text-destructive">{voteError}</p>
                        )}
                        <Button
                          onClick={handlePollSubmit}
                          disabled={!selectedPollAnswer}
                          className="mt-5 w-full rounded-xl ripple-container"
                          size="sm"
                        >
                          Submit vote
                        </Button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-12 flex items-center justify-between text-sm">
                <Link
                  href="/"
                  className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" /> Home
                </Link>
                <Link
                  href="/insights"
                  className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  View insights <Share2 className="h-4 w-4" />
                </Link>
              </div>

              <p className="mt-10 text-center text-[11px] text-muted-foreground/30">
                {SITE_NAME} by {CREATOR_NAME} — a thought experiment, not a prediction.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ResultsPageContent />
    </Suspense>
  );
}
