"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { useState, useEffect, useCallback } from "react";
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
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { ClientErrorBoundary } from "@/components/client-error-boundary";
import { getVerdict } from "@/lib/perspectives";
import {
  PERSPECTIVE_OPTIONS,
  POLL_OPTIONS,
  SITE_NAME,
  CREATOR_NAME,
  type Perspective,
} from "@/lib/constants";
import { events } from "@/lib/analytics";
import { Confetti, ScoreParticles } from "@/components/confetti";
import { Toast } from "@/components/toast-notification";
import { MagneticButton } from "@/components/magnetic-button";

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

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const animatedScore = useAnimatedCounter(score, 2200);

  const getGradientId = (s: number) => {
    if (s >= 90) return "emerald";
    if (s >= 75) return "blue";
    if (s >= 60) return "cyan";
    if (s >= 40) return "amber";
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
        <circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" strokeWidth="5" className="text-white/5" />
        <motion.circle
          cx="100" cy="100" r="58" fill="none"
          stroke={`url(#${getGradientId(score)})`}
          strokeWidth="5" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 2.2, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.5 }}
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

function PerspectiveChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative rounded-full px-4 py-2 text-xs font-medium transition-all ${
        active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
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
  const insights = useQuery(api.insights.getInsights);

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
            totalPollVotes > 0
              ? Math.round((item.votes / totalPollVotes) * 100)
              : 0;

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
        <Link href="/insights" className="text-primary underline-offset-2 hover:underline">
          insights page
        </Link>
        .
      </p>
    </>
  );
}

export default function ResultsPage() {
  const params = useParams();
  const submissionId = params.submissionId as string;
  const submission = useQuery(api.submissions.getSubmission, {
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

  useEffect(() => {
    if (!submission) return;

    events.resultViewed(submissionId, submission.score);
    if (typeof window !== "undefined") {
      localStorage.setItem("latestSubmissionId", submissionId);
      const completionKey = `test_completed:${submissionId}`;
      if (!sessionStorage.getItem(completionKey)) {
        events.testCompleted(submission.score, submission.category);
        sessionStorage.setItem(completionKey, "1");
      }
    }

    // Dramatic reveal sequence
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

  const handleCopy = useCallback(() => {
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
    navigator.clipboard.writeText(`${siteUrl}/results/${submissionId}`);
    setToastMsg("Link copied to clipboard!");
    events.copyLinkClicked();
  }, [submissionId]);

  const handleShareX = useCallback(() => {
    if (!submission) return;
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
    const shareText = `I scored ${submission.score}/100 on the AI Adaptability Index — ${submission.category}. How AI-ready is your dev workflow?`;
    events.shareClicked("x");
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(`${siteUrl}/results/${submissionId}`)}`,
      "_blank"
    );
  }, [submission, submissionId]);

  const handlePollSubmit = async () => {
    if (!selectedPollAnswer) return;
    try {
      await submitVote({ submissionId: submissionId as Id<"submissions">, answer: selectedPollAnswer });
      setPollSubmitted(true);
      setVoteError(null);
      events.pollSubmitted(selectedPollAnswer);
      setToastMsg("Vote submitted! Thanks for sharing your opinion.");
    } catch (e) {
      setVoteError(e instanceof Error ? e.message : "Failed to submit vote");
    }
  };

  if (submission === undefined) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="gradient-mesh absolute inset-0 opacity-30" />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 flex flex-col items-center gap-4">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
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
            <Button className="gap-2 rounded-xl"><Zap className="h-4 w-4" /> Take the test</Button>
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

  return (
    <div className="min-h-screen bg-background">
      <Confetti active={showConfetti} />
      <Toast message={toastMsg || ""} visible={!!toastMsg} onClose={() => setToastMsg(null)} />
      <ScoreParticles score={submission.score} />

      <div className="gradient-mesh absolute inset-0 opacity-20" />
      <div className="grid-bg absolute inset-0 opacity-30" />

      {/* Nav */}
      <nav className="relative z-10">
        <div className="glass border-b border-white/5">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <Link href="/" className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight">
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
                <Button size="sm" variant="outline" className="gap-1.5 rounded-xl border-white/10">
                  <RotateCcw className="h-3.5 w-3.5" /> Retake
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {/* Score reveal */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 text-center"
        >
          <ScoreRing score={submission.score} />

          <AnimatePresence>
            {revealPhase >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6 }}
              >
                {/* Category badge */}
                <motion.div
                  className="category-badge mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-white/5 px-5 py-2.5"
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
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Perspective switcher - appears after reveal */}
        <AnimatePresence>
          {revealPhase >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-6 flex flex-wrap items-center justify-center gap-1 rounded-2xl bg-white/[0.03] p-1.5">
                {PERSPECTIVE_OPTIONS.map((p) => (
                  <PerspectiveChip
                    key={p}
                    label={p}
                    active={activePerspective === p}
                    onClick={() => {
                      setSelectedPerspective(p);
                      events.perspectiveSwitched(p);
                    }}
                  />
                ))}
              </div>

              {/* Verdict card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePerspective}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="glass-card rounded-2xl p-8"
                >
                  <div className="mb-1 text-xs font-medium uppercase tracking-widest text-primary/60">
                    {activePerspective} perspective
                  </div>
                  <h3 className="text-xl font-bold">{verdict.shortHeadline}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {verdict.verdictParagraph}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Breakdown */}
              <div className="mt-8">
                <button
                  onClick={() => setShowBreakdown(!showBreakdown)}
                  className="group flex w-full items-center justify-between rounded-xl bg-white/[0.03] px-6 py-4 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <div>
                    <h3 className="font-semibold">Score Breakdown</h3>
                    <p className="text-xs text-muted-foreground">
                      How we calculated your {submission.score}
                    </p>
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
                      <div className="mt-3 space-y-2.5">
                        {submission.breakdown.map((dim, i) => (
                          <motion.div
                            key={dim.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.08 }}
                            whileHover={{ scale: 1.01, x: 4 }}
                            className="glass-card cursor-default rounded-xl p-5"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div>
                                <span className="text-sm font-semibold">{dim.name}</span>
                                <span className="ml-2 rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  {Math.round(dim.weight * 100)}%
                                </span>
                              </div>
                              <motion.span
                                className="font-mono text-lg font-bold text-primary"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.08 }}
                              >
                                {dim.score}
                              </motion.span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                              <motion.div
                                className="h-full rounded-full bg-gradient-to-r from-primary/80 to-primary"
                                initial={{ width: 0 }}
                                animate={{ width: `${dim.score}%` }}
                                transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 + i * 0.08 }}
                              />
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground/60">{dim.description}</p>
                          </motion.div>
                        ))}
                      </div>

                      <div className="mt-4 rounded-xl bg-white/[0.02] p-5 text-xs leading-relaxed text-muted-foreground/50">
                        <strong className="text-muted-foreground/70">How it works:</strong>{" "}
                        Each dimension is scored 0–100, multiplied by its weight, summed, and clamped to 0–100
                        with ±3 deterministic variance.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Poll */}
              <div className="mt-8">
                {!showPoll && !hasPollVote ? (
                  <motion.button
                    onClick={() => { setShowPoll(true); events.pollOpened(); }}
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
                          Live poll snapshot is temporarily unavailable. You can still view the rest
                          of your result and revisit the insights page once aggregate data recovers.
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
                            selectedPollAnswer === option ? "selected" : "border-white/8"
                          }`}
                        >
                          <div className={`h-4 w-4 shrink-0 rounded-full border-2 transition-all ${
                            selectedPollAnswer === option
                              ? "border-primary bg-primary shadow-lg shadow-primary/30"
                              : "border-white/20"
                          }`} />
                          <span className="relative z-10">{option}</span>
                        </motion.button>
                      ))}
                    </div>
                    {voteError && <p className="mt-3 text-xs text-destructive">{voteError}</p>}
                    <Button onClick={handlePollSubmit} disabled={!selectedPollAnswer} className="mt-5 w-full rounded-xl ripple-container" size="sm">
                      Submit vote
                    </Button>
                  </motion.div>
                )}
              </div>

              {/* Share */}
              <div className="mt-8 glass-card rounded-2xl p-6">
                <h3 className="mb-4 font-semibold">Share your results</h3>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <MagneticButton className="flex-1" strength={0.2}>
                    <Button onClick={handleShareX} variant="outline" className="w-full gap-2 rounded-xl border-white/10 hover:bg-white/5 ripple-container">
                      <ExternalLink className="h-4 w-4" /> Share on X
                    </Button>
                  </MagneticButton>
                  <MagneticButton className="flex-1" strength={0.2}>
                    <Button onClick={handleCopy} variant="outline" className="w-full gap-2 rounded-xl border-white/10 hover:bg-white/5 ripple-container">
                      <Copy className="h-4 w-4" /> Copy link
                    </Button>
                  </MagneticButton>
                </div>
              </div>

              {/* Footer nav */}
              <div className="mt-12 flex items-center justify-between text-sm">
                <Link href="/" className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="h-4 w-4" /> Home
                </Link>
                <Link href="/insights" className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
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
