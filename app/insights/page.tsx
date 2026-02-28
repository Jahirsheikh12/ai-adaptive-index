"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Sparkles,
  Zap,
  Activity,
  Radio,
  Filter,
  Trophy,
  Radar,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import {
  AI_FREQUENCY_OPTIONS,
  EXPERIENCE_BANDS,
  ROLES,
  SCORE_BUCKETS,
  SITE_NAME,
} from "@/lib/constants";
import { events } from "@/lib/analytics";

const BUCKET_COLORS = ["#f97316", "#fbbf24", "#22d3ee", "#60a5fa", "#34d399"];

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: 1.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => {
      controls.stop();
      unsub();
    };
  }, [value, motionValue, rounded]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
}

function InteractiveBar({
  data,
  maxValue,
}: {
  data: { name: string; value: number }[];
  maxValue: number;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {data.map((item, index) => {
        const percentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
        const isHovered = hoveredIndex === index;

        return (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="group cursor-default"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="truncate text-xs text-muted-foreground transition-colors group-hover:text-foreground">
                {item.name}
              </span>
              <motion.span
                className="ml-2 font-mono text-xs font-semibold tabular-nums"
                animate={
                  isHovered ? { scale: 1.15, color: "oklch(0.75 0.15 270)" } : { scale: 1 }
                }
              >
                {item.value}
              </motion.span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/[0.04]">
              <motion.div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  background: isHovered
                    ? "linear-gradient(90deg, oklch(0.75 0.15 270), oklch(0.7 0.18 200))"
                    : "linear-gradient(90deg, oklch(0.75 0.15 270 / 0.6), oklch(0.7 0.18 200 / 0.3))",
                  boxShadow: isHovered
                    ? "0 0 12px oklch(0.75 0.15 270 / 0.3)"
                    : "none",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(percentage, 4)}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.05 }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (nextValue: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/50">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-sm normal-case tracking-normal text-foreground outline-none transition-colors focus:border-primary/50"
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function InsightsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showConnectionHint, setShowConnectionHint] = useState(false);

  const roleFilter = searchParams.get("role") ?? "";
  const experienceFilter = searchParams.get("experienceBand") ?? "";
  const aiFrequencyFilter = searchParams.get("aiFrequency") ?? "";

  const insights = useQuery(api.insights.getInsights, {
    role: roleFilter || undefined,
    experienceBand: experienceFilter || undefined,
    aiFrequency: aiFrequencyFilter || undefined,
  });

  const updateFilter = useCallback(
    (key: "role" | "experienceBand" | "aiFrequency", value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      router.replace(next.size ? `/insights?${next.toString()}` : "/insights");
      events.insightsFilterChanged({
        role: key === "role" ? value || null : roleFilter || null,
        experienceBand:
          key === "experienceBand" ? value || null : experienceFilter || null,
        aiFrequency:
          key === "aiFrequency" ? value || null : aiFrequencyFilter || null,
      });
    },
    [aiFrequencyFilter, experienceFilter, roleFilter, router, searchParams]
  );

  useEffect(() => {
    if (insights !== undefined) return;
    const timer = setTimeout(() => setShowConnectionHint(true), 8000);
    return () => clearTimeout(timer);
  }, [insights]);

  if (insights === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="gradient-mesh absolute inset-0 opacity-20" />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Activity className="h-10 w-10 text-primary" />
          </motion.div>
          <p className="text-sm text-muted-foreground">Loading insights...</p>
          {showConnectionHint && (
            <div className="max-w-xs text-center">
              <p className="text-xs text-muted-foreground/70">
                Still waiting for Convex data. Verify your backend connection and try again.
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

  const bucketData = SCORE_BUCKETS.map((bucket) => ({
    name: bucket.shortLabel,
    fullName: bucket.label,
    value: insights.scoreBuckets[bucket.key] ?? 0,
  }));

  const roleData = Object.entries(insights.roleAverages)
    .map(([name, data]) => ({ name, value: data.average, count: data.count }))
    .sort((a, b) => b.value - a.value);

  const experienceData = Object.entries(insights.experienceAverages)
    .map(([name, data]) => ({ name, value: data.average, count: data.count }))
    .sort((a, b) => b.value - a.value);

  const aiFreqData = Object.entries(insights.aiFrequencyDistribution).map(
    ([name, value]) => ({ name, value })
  );

  const pollData = Object.entries(insights.pollResults)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const archetypeData = Object.entries(insights.archetypeDistribution)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const totalPollVotes = pollData.reduce((sum, item) => sum + item.value, 0);
  const updatedLabel =
    insights.lastUpdatedAt > 0
      ? `Updated ${formatDistanceToNow(insights.lastUpdatedAt, { addSuffix: true })}`
      : "Updated just now";

  const hasFilters = Boolean(roleFilter || experienceFilter || aiFrequencyFilter);

  return (
    <div className="min-h-screen bg-background">
      <div className="gradient-mesh absolute inset-0 opacity-15" />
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
            <Link href="/test">
              <Button size="sm" className="gap-1.5 rounded-xl">
                <Zap className="h-3.5 w-3.5" /> Take the test
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>

          <div className="flex items-center gap-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-widest text-primary/60">
              Live data
            </div>
            {insights.total > 0 && (
              <motion.div
                className="mb-2 flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-400"
                animate={{ opacity: [1, 0.6, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Radio className="h-2.5 w-2.5" /> Real-time
              </motion.div>
            )}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Public Insights
          </h1>
          <p className="mt-2 text-muted-foreground">
            Filter the pulse of the developer AI transition by role, experience, and usage habits.
          </p>
          <p className="mt-2 text-xs text-muted-foreground/50">{updatedLabel}</p>
        </motion.div>

        <div className="mt-8 glass-card rounded-[28px] p-6">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-primary/60">
            <Filter className="h-3.5 w-3.5" />
            Filters
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <FilterSelect
              label="Role"
              value={roleFilter}
              options={ROLES}
              onChange={(value) => updateFilter("role", value)}
            />
            <FilterSelect
              label="Experience"
              value={experienceFilter}
              options={EXPERIENCE_BANDS}
              onChange={(value) => updateFilter("experienceBand", value)}
            />
            <FilterSelect
              label="AI Usage"
              value={aiFrequencyFilter}
              options={AI_FREQUENCY_OPTIONS}
              onChange={(value) => updateFilter("aiFrequency", value)}
            />
          </div>
          {hasFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              {roleFilter && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
                  Role: {roleFilter}
                </span>
              )}
              {experienceFilter && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
                  Experience: {experienceFilter}
                </span>
              )}
              {aiFrequencyFilter && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
                  AI usage: {aiFrequencyFilter}
                </span>
              )}
            </div>
          )}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-4 rounded-xl"
              onClick={() => router.replace("/insights")}
            >
              Clear filters
            </Button>
          )}
        </div>

        {insights.total === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-20 text-center">
            <motion.div
              className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/[0.03]"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <span className="text-4xl">📊</span>
            </motion.div>
            <h2 className="text-xl font-bold">No submissions yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Be the first to take the test and watch insights come alive.
            </p>
            <Link href="/test" className="mt-6 inline-block">
              <Button className="gap-2 rounded-xl">
                <Zap className="h-4 w-4" /> Take the test
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="mt-10 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="insight-card glass-card rounded-2xl p-7"
              >
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
                  <Users className="h-3.5 w-3.5" /> Total Submissions
                </div>
                <p className="mt-3 text-5xl font-extrabold tabular-nums">
                  <AnimatedNumber value={insights.total} />
                </p>
                <div className="mt-2 text-xs text-muted-foreground/40">
                  matching this view
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="insight-card glass-card rounded-2xl p-7"
              >
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
                  <TrendingUp className="h-3.5 w-3.5" /> Average Score
                </div>
                <p className="mt-3 text-5xl font-extrabold tabular-nums">
                  <AnimatedNumber value={insights.averageScore} />
                  <span className="text-xl text-muted-foreground/30"> / 100</span>
                </p>
                <div className="mt-2 text-xs text-muted-foreground/40">filtered cohort</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="insight-card glass-card rounded-2xl p-7"
              >
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
                  <Trophy className="h-3.5 w-3.5" /> Highest-scoring role
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {insights.highlights.topRole ?? "Not enough data"}
                </p>
                <div className="mt-2 text-xs text-muted-foreground/40">
                  in the current slice
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="insight-card glass-card rounded-2xl p-7"
              >
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
                  <Radar className="h-3.5 w-3.5" /> Common archetype
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {insights.highlights.commonArchetype ?? "Not enough data"}
                </p>
                <div className="mt-2 text-xs text-muted-foreground/40">
                  most common identity in this slice
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="insight-card glass-card rounded-2xl p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-bold">Score Distribution</h3>
                <span className="text-xs text-muted-foreground/40">{insights.total} total</span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bucketData} barCategoryGap="20%">
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "oklch(0.6 0.02 270)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "oklch(0.6 0.02 270)" }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
                      contentStyle={{
                        backgroundColor: "oklch(0.14 0.005 270)",
                        border: "1px solid oklch(0.22 0.01 270)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        boxShadow: "0 8px 30px oklch(0 0 0 / 0.3)",
                      }}
                      formatter={(
                        value: number,
                        _name: string,
                        props: { payload?: { fullName?: string } }
                      ) => [`${value} submissions`, props.payload?.fullName || ""]}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {bucketData.map((_, index) => (
                        <Cell key={index} fill={BUCKET_COLORS[index]} fillOpacity={0.85} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-2">
              {roleData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="insight-card glass-card rounded-2xl p-8"
                >
                  <h3 className="mb-6 text-lg font-bold">Average by Role</h3>
                  <InteractiveBar data={roleData} maxValue={100} />
                </motion.div>
              )}

              {experienceData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="insight-card glass-card rounded-2xl p-8"
                >
                  <h3 className="mb-6 text-lg font-bold">Average by Experience</h3>
                  <InteractiveBar data={experienceData} maxValue={100} />
                </motion.div>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {aiFreqData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="insight-card glass-card rounded-2xl p-8"
                >
                  <h3 className="mb-6 text-lg font-bold">AI Usage Frequency</h3>
                  <InteractiveBar
                    data={aiFreqData}
                    maxValue={Math.max(...aiFreqData.map((item) => item.value))}
                  />
                </motion.div>
              )}

              {archetypeData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="insight-card glass-card rounded-2xl p-8"
                >
                  <h3 className="mb-6 text-lg font-bold">Archetype Distribution</h3>
                  <InteractiveBar
                    data={archetypeData}
                    maxValue={Math.max(...archetypeData.map((item) => item.value))}
                  />
                </motion.div>
              )}
            </div>

            {pollData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="insight-card glass-card rounded-2xl p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">What will AI do to developer roles?</h3>
                    <p className="text-xs text-muted-foreground/40">
                      {totalPollVotes} votes
                    </p>
                  </div>
                  <span className="text-2xl">🗳</span>
                </div>
                <div className="space-y-4">
                  {pollData.map((item, index) => {
                    const pct =
                      totalPollVotes > 0
                        ? Math.round((item.value / totalPollVotes) * 100)
                        : 0;
                    return (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                      >
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{item.name}</span>
                          <span className="font-mono text-xs font-bold">{pct}%</span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-white/[0.04]">
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              background: `linear-gradient(90deg, ${BUCKET_COLORS[index % BUCKET_COLORS.length]}cc, ${BUCKET_COLORS[index % BUCKET_COLORS.length]}44)`,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              duration: 1,
                              ease: "easeOut",
                              delay: 0.2 + index * 0.1,
                            }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>
        )}

        <p className="mt-16 text-center text-[11px] text-muted-foreground/30">
          All data is anonymous. No PII collected.
        </p>
      </div>
    </div>
  );
}

export default function InsightsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <InsightsPageContent />
    </Suspense>
  );
}
