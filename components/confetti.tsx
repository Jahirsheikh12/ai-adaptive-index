"use client";

import { useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  shape: "circle" | "square" | "triangle" | "star";
  velocity: { x: number; y: number };
  delay: number;
}

const COLORS = [
  "#a78bfa", // violet
  "#60a5fa", // blue
  "#34d399", // emerald
  "#fbbf24", // amber
  "#f472b6", // pink
  "#22d3ee", // cyan
  "#fb923c", // orange
  "#c084fc", // purple
];

function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function ShapeComponent({
  shape,
  color,
}: {
  shape: Particle["shape"];
  color: string;
}) {
  switch (shape) {
    case "circle":
      return (
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: color }}
        />
      );
    case "square":
      return (
        <div
          className="h-2.5 w-2.5 rounded-sm"
          style={{ backgroundColor: color }}
        />
      );
    case "triangle":
      return (
        <div
          style={{
            width: 0,
            height: 0,
            borderLeft: "5px solid transparent",
            borderRight: "5px solid transparent",
            borderBottom: `10px solid ${color}`,
          }}
        />
      );
    case "star":
      return (
        <span style={{ color, fontSize: "14px", lineHeight: 1 }}>&#10022;</span>
      );
  }
}

export function Confetti({
  active,
  particleCount = 60,
}: {
  active: boolean;
  particleCount?: number;
}) {
  const generateParticles = useCallback(() => {
    const shapes: Particle["shape"][] = [
      "circle",
      "square",
      "triangle",
      "star",
    ];
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: randomBetween(10, 90),
      y: -10,
      rotation: randomBetween(0, 360),
      scale: randomBetween(0.5, 1.5),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      velocity: {
        x: randomBetween(-3, 3),
        y: randomBetween(2, 6),
      },
      delay: randomBetween(0, 0.8),
    }));
  }, [particleCount]);

  const particles = useMemo(() => {
    if (!active) return [];
    return generateParticles();
  }, [active, generateParticles]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              left: `${p.x}%`,
              top: "-5%",
              rotate: 0,
              scale: 0,
              opacity: 1,
            }}
            animate={{
              top: "110%",
              left: `${p.x + p.velocity.x * 15}%`,
              rotate: p.rotation + randomBetween(180, 720),
              scale: p.scale,
              opacity: [1, 1, 0.8, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: randomBetween(2, 3.5),
              delay: p.delay,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="absolute"
          >
            <ShapeComponent shape={p.shape} color={p.color} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ScoreParticles({ score }: { score: number }) {
  const count = Math.floor(score / 10) + 5;
  const [particles] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: randomBetween(20, 80),
      y: randomBetween(20, 80),
      size: randomBetween(2, 5),
      duration: randomBetween(3, 7),
      delay: randomBetween(0, 3),
      color:
        score >= 75
          ? COLORS[Math.floor(Math.random() * 3)]
          : score >= 40
            ? COLORS[Math.floor(Math.random() * COLORS.length)]
            : COLORS[3 + Math.floor(Math.random() * 3)],
    }))
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0, 0.6, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
