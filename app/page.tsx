"use client";

import Link from "next/link";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  ArrowRight,
  Brain,
  BarChart3,
  Share2,
  Github,
  Linkedin,
  Twitter,
  ChevronDown,
  Sparkles,
  Zap,
  Target,
  Eye,
  Flame,
  Building2,
  SmilePlus,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SITE_NAME,
  SITE_DESCRIPTION,
  CREATOR_NAME,
  CREATOR_X,
  CREATOR_GITHUB,
  CREATOR_LINKEDIN,
} from "@/lib/constants";
import { useState } from "react";
import { MagneticButton } from "@/components/magnetic-button";
import { TypingText } from "@/components/typing-text";

const fadeUp = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const FAQ_ITEMS = [
  {
    q: "Is this a real AI assessment?",
    a: "No — it's a thought experiment. It uses a weighted scoring model to estimate how AI-integrated your developer workflow is, but it's not a scientific instrument.",
  },
  {
    q: "Does this predict if I'll lose my job?",
    a: "Absolutely not. This is about adaptability awareness, not job displacement prediction. The disclaimer is clear: this is exploratory, not predictive.",
  },
  {
    q: "How is my score calculated?",
    a: "Your score is a composite of 6 dimensions: AI integration depth, learning velocity, automation mindset, stack modernity, skill resilience, and role adaptability — each weighted differently.",
  },
  {
    q: "Is my data stored?",
    a: "We store your responses anonymously to generate aggregate insights. No personally identifiable information is collected — ever.",
  },
  {
    q: "Can I retake the test?",
    a: "Yes! Each submission creates a unique, shareable result. Take it again whenever your workflow evolves.",
  },
];

const PERSPECTIVE_PREVIEWS = [
  { name: "Balanced", icon: <Scale className="h-4 w-4" />, desc: "Calm, fair analysis", accent: "from-slate-400/10 to-transparent" },
  { name: "Optimistic", icon: <Sparkles className="h-4 w-4" />, desc: "Glass half full", accent: "from-emerald-400/10 to-transparent" },
  { name: "Realist", icon: <Eye className="h-4 w-4" />, desc: "No sugar coating", accent: "from-amber-400/10 to-transparent" },
  { name: "Brutal", icon: <Flame className="h-4 w-4" />, desc: "Sharp, not toxic", accent: "from-rose-400/10 to-transparent" },
  { name: "Corporate", icon: <Building2 className="h-4 w-4" />, desc: "HR-style satire", accent: "from-indigo-400/10 to-transparent" },
  { name: "Meme", icon: <SmilePlus className="h-4 w-4" />, desc: "Light & fun", accent: "from-pink-400/10 to-transparent" },
];

const DIMENSIONS = [
  { name: "AI Integration Depth", weight: 25, color: "#a78bfa", desc: "How deeply AI tools are woven into your daily workflow" },
  { name: "Learning Velocity", weight: 20, color: "#60a5fa", desc: "How fast you pick up and ship with new technologies" },
  { name: "Role Adaptability", weight: 20, color: "#22d3ee", desc: "How well your role positions you for AI augmentation" },
  { name: "Automation Mindset", weight: 15, color: "#34d399", desc: "Your instinct to automate repetitive work" },
  { name: "Stack Modernity", weight: 10, color: "#fbbf24", desc: "How modern and AI-compatible your tech stack is" },
  { name: "Skill Resilience", weight: 10, color: "#f472b6", desc: "How well your core skills resist automation" },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      viewport={{ once: true }}
      className="border-b border-white/5 last:border-b-0"
    >
      <button
        onClick={() => setOpen(!open)}
        className="group flex w-full items-center justify-between py-5 text-left text-sm font-medium transition-colors hover:text-primary"
      >
        <span>{q}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:text-primary ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="pb-5 text-sm leading-relaxed text-muted-foreground"
        >
          {a}
        </motion.div>
      )}
    </motion.div>
  );
}

function FloatingOrb({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl ${className}`}
      animate={{
        y: [0, -30, 0],
        x: [0, 15, 0],
        scale: [1, 1.1, 1],
      }}
      transition={{ duration: 8, repeat: Infinity, delay, ease: "easeInOut" }}
    />
  );
}

function InteractiveDimension({
  dim,
  index,
  isHovered,
  onHover,
}: {
  dim: (typeof DIMENSIONS)[number];
  index: number;
  isHovered: boolean;
  onHover: (i: number | null) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      viewport={{ once: true }}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      className="group cursor-pointer"
    >
      <div className="flex items-center gap-4 rounded-xl px-4 py-3 transition-all hover:bg-white/[0.03]">
        <motion.div
          className="h-3 w-3 rounded-full shrink-0"
          style={{ backgroundColor: dim.color }}
          animate={isHovered ? { scale: [1, 1.5, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">{dim.name}</span>
            <span className="font-mono text-xs text-muted-foreground">{dim.weight}%</span>
          </div>
          <motion.div
            initial={false}
            animate={{ height: isHovered ? "auto" : 0, opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="mt-1 text-xs text-muted-foreground/70">{dim.desc}</p>
          </motion.div>
          {/* Weight bar */}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: dim.color }}
              initial={{ width: 0 }}
              whileInView={{ width: `${dim.weight * 4}%` }}
              transition={{ duration: 0.8, delay: 0.3 + index * 0.08 }}
              viewport={{ once: true }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function HomePage() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlightX = useTransform(mouseX, (v) => v - 200);
  const spotlightY = useTransform(mouseY, (v) => v - 200);
  const [hoveredDim, setHoveredDim] = useState<number | null>(null);

  return (
    <div
      className="min-h-screen bg-background"
      onMouseMove={(e) => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }}
    >
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full">
        <div className="glass border-b border-white/5">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <span className="font-mono text-sm font-bold tracking-tight">
                {SITE_NAME}
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/insights">
                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
                  Insights
                </Button>
              </Link>
              <MagneticButton>
                <Link href="/test">
                  <Button size="sm" className="gap-1.5 bg-primary/90 hover:bg-primary">
                    <Zap className="h-3.5 w-3.5" />
                    Take the test
                  </Button>
                </Link>
              </MagneticButton>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-16">
        <div className="gradient-mesh absolute inset-0" />
        <div className="grid-bg absolute inset-0" />
        <FloatingOrb className="left-1/4 top-1/4 h-64 w-64 bg-primary/10" delay={0} />
        <FloatingOrb className="right-1/4 top-1/3 h-48 w-48 bg-chart-2/10" delay={2} />
        <FloatingOrb className="bottom-1/4 left-1/3 h-56 w-56 bg-chart-4/8" delay={4} />

        <motion.div
          className="pointer-events-none fixed z-30 h-[400px] w-[400px] rounded-full bg-primary/5 blur-3xl"
          style={{ left: spotlightX, top: spotlightY }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-medium text-primary backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            A thought experiment by {CREATOR_NAME}
          </motion.div>

          <motion.h1
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
          >
            How AI-ready
            <br />
            is your{" "}
            <TypingText
              words={["workflow", "stack", "mindset", "career", "future"]}
              className="shimmer-text"
              interval={2500}
            />
            <span className="shimmer-text">?</span>
          </motion.h1>

          <motion.p
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            {SITE_DESCRIPTION}
          </motion.p>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <MagneticButton strength={0.15}>
              <Link href="/test">
                <Button
                  size="lg"
                  className="group h-14 gap-3 rounded-2xl px-8 text-base font-semibold shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 ripple-container"
                >
                  <Zap className="h-5 w-5" />
                  Take the test
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
            <Link href="/insights">
              <Button
                size="lg"
                variant="outline"
                className="h-14 gap-2 rounded-2xl border-white/10 px-8 text-base font-medium text-muted-foreground hover:border-white/20 hover:bg-white/5 hover:text-foreground"
              >
                <BarChart3 className="h-4 w-4" />
                View live insights
              </Button>
            </Link>
          </motion.div>

          {/* Interactive mini-stats */}
          <motion.div
            custom={5}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mx-auto mt-16 grid max-w-sm grid-cols-3 gap-4"
          >
            {[
              { label: "Dimensions", value: "6", icon: "📊" },
              { label: "Perspectives", value: "6", icon: "🎭" },
              { label: "Questions", value: "10", icon: "❓" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ scale: 1.08, y: -4 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="glass-card cursor-default rounded-xl px-4 py-3 text-center"
              >
                <div className="mb-1 text-xl">{stat.icon}</div>
                <div className="text-xl font-bold text-primary">{stat.value}</div>
                <div className="text-[10px] text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="h-5 w-5 text-muted-foreground/40" />
        </motion.div>
      </section>

      {/* How it works */}
      <section className="relative border-t border-white/5 py-32">
        <div className="mx-auto max-w-5xl px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-center"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-primary/70">
              Simple process
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center text-3xl font-bold sm:text-4xl"
          >
            Three steps to your score
          </motion.h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: <Target className="h-6 w-6" />,
                step: "01",
                title: "Answer honestly",
                desc: "10 questions about your role, stack, AI usage, and learning habits. Takes ~3 minutes.",
                gradient: "from-chart-1/20 to-transparent",
                emoji: "🎯",
              },
              {
                icon: <Brain className="h-6 w-6" />,
                step: "02",
                title: "Get your score",
                desc: "A composite score across 6 weighted dimensions — with verdicts from balanced to brutally honest.",
                gradient: "from-primary/20 to-transparent",
                emoji: "🧠",
              },
              {
                icon: <Share2 className="h-6 w-6" />,
                step: "03",
                title: "Share & compare",
                desc: "Get a unique shareable link with dynamic OG card. Compare with the community in live insights.",
                gradient: "from-chart-2/20 to-transparent",
                emoji: "🔗",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="glass-card group relative cursor-default rounded-2xl p-8"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${item.gradient} opacity-0 transition-opacity group-hover:opacity-100`}
                />
                <div className="relative">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-xs text-primary/40">{item.step}</span>
                    <motion.span
                      className="text-2xl"
                      whileHover={{ scale: 1.3, rotate: 10 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      {item.emoji}
                    </motion.span>
                  </div>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all group-hover:scale-110 group-hover:bg-primary/15">
                    {item.icon}
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Dimensions Explorer */}
      <section className="relative border-t border-white/5 py-32">
        <div className="mx-auto max-w-4xl px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-center"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-primary/70">
              What we measure
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 text-center text-3xl font-bold sm:text-4xl"
          >
            Six dimensions of adaptability
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-12 text-center text-sm text-muted-foreground"
          >
            Hover each dimension to learn more
          </motion.p>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Dimension list */}
            <div className="space-y-1">
              {DIMENSIONS.map((dim, i) => (
                <InteractiveDimension
                  key={dim.name}
                  dim={dim}
                  index={i}
                  isHovered={hoveredDim === i}
                  onHover={setHoveredDim}
                />
              ))}
            </div>

            {/* Visual weight pie */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex items-center justify-center"
            >
              <div className="relative h-64 w-64">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  {DIMENSIONS.reduce(
                    (acc, dim, i) => {
                      const startAngle = acc.offset;
                      const angle = (dim.weight / 100) * 360;
                      const endAngle = startAngle + angle;
                      const largeArcFlag = angle > 180 ? 1 : 0;
                      const startRad = (startAngle * Math.PI) / 180;
                      const endRad = (endAngle * Math.PI) / 180;
                      const x1 = 50 + 40 * Math.cos(startRad);
                      const y1 = 50 + 40 * Math.sin(startRad);
                      const x2 = 50 + 40 * Math.cos(endRad);
                      const y2 = 50 + 40 * Math.sin(endRad);

                      acc.elements.push(
                        <motion.path
                          key={dim.name}
                          d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                          fill={dim.color}
                          fillOpacity={hoveredDim === i ? 0.9 : 0.5}
                          stroke="oklch(0.1 0.005 270)"
                          strokeWidth="0.5"
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                          style={{ transformOrigin: "50px 50px" }}
                          className="transition-all duration-300"
                        />
                      );
                      acc.offset = endAngle;
                      return acc;
                    },
                    { offset: 0, elements: [] as React.ReactNode[] }
                  ).elements}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-extrabold">100</div>
                    <div className="text-xs text-muted-foreground">total weight</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Perspectives Preview */}
      <section className="relative border-t border-white/5 py-32">
        <div className="mx-auto max-w-4xl px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-center"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-primary/70">
              Choose your lens
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-4 text-center text-3xl font-bold sm:text-4xl"
          >
            Six ways to read your score
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-12 text-center text-sm text-muted-foreground"
          >
            Same score. Very different vibes.
          </motion.p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PERSPECTIVE_PREVIEWS.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.01, y: -2 }}
                className="glass-card group relative cursor-default overflow-hidden rounded-2xl border border-white/8 p-5 transition-colors hover:border-white/20"
              >
                <div
                  className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${p.accent} opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
                />
                <div className="relative flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-muted-foreground transition-colors group-hover:text-foreground">
                    {p.icon}
                  </div>
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.desc}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="relative border-t border-white/5 py-32">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-chart-2/10 text-3xl font-bold text-primary"
              whileHover={{ rotate: [0, -5, 5, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              J
            </motion.div>
            <h2 className="mb-4 text-2xl font-bold">
              Built by {CREATOR_NAME}
            </h2>
            <p className="mb-8 leading-relaxed text-muted-foreground">
              Software engineer exploring the intersection of AI and developer
              productivity. This project is a thought experiment — not a hiring
              tool, not a judgment, just an interesting way to think about how
              we&apos;re adapting to the AI era.
            </p>
            <div className="flex items-center justify-center gap-2">
              {[
                { href: CREATOR_X, icon: <Twitter className="h-4 w-4" />, label: "X" },
                { href: CREATOR_GITHUB, icon: <Github className="h-4 w-4" />, label: "GitHub" },
                { href: CREATOR_LINKEDIN, icon: <Linkedin className="h-4 w-4" />, label: "LinkedIn" },
              ].map((social) => (
                <MagneticButton key={social.label} strength={0.4}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-all hover:scale-105 hover:text-primary"
                  >
                    {social.icon}
                  </a>
                </MagneticButton>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative border-t border-white/5 py-32">
        <div className="mx-auto max-w-2xl px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-center"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-primary/70">
              Common questions
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center text-3xl font-bold"
          >
            FAQ
          </motion.h2>
          <div className="glass-card rounded-2xl px-8 py-2">
            {FAQ_ITEMS.map((item, i) => (
              <FAQItem key={item.q} q={item.q} a={item.a} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative border-t border-white/5 py-32">
        <div className="gradient-mesh absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-2xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              className="mb-6 inline-block text-5xl"
              animate={{ rotate: [0, -5, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🚀
            </motion.div>
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              Ready to find out?
            </h2>
            <p className="mb-8 text-muted-foreground">
              Takes 3 minutes. No signup. Totally anonymous.
            </p>
            <MagneticButton strength={0.12}>
              <Link href="/test">
                <Button
                  size="lg"
                  className="group h-14 gap-3 rounded-2xl px-10 text-base font-semibold shadow-lg shadow-primary/20 ripple-container"
                >
                  <Zap className="h-5 w-5" />
                  Take the test now
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
          </motion.div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="border-t border-white/5 py-8">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-[11px] leading-relaxed text-muted-foreground/50">
            <strong className="text-muted-foreground/70">Disclaimer:</strong>{" "}
            This is a thought experiment. It does not predict job displacement,
            measure actual competence, or serve as a hiring signal. The scoring
            model is opinionated and simplified. Have fun with it.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-muted-foreground/50">
          <span className="flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-primary/40" />
            {SITE_NAME} by {CREATOR_NAME}
          </span>
          <div className="flex items-center gap-6">
            <Link href="/insights" className="transition-colors hover:text-foreground">
              Insights
            </Link>
            <a
              href={CREATOR_GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
