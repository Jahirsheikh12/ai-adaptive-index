"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, X } from "lucide-react";
import { useEffect } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "info" | "error";
  visible: boolean;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type = "success",
  visible,
  onClose,
  duration = 2500,
}: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose, duration]);

  const icon = {
    success: <Check className="h-4 w-4 text-emerald-400" />,
    info: <Copy className="h-4 w-4 text-blue-400" />,
    error: <X className="h-4 w-4 text-red-400" />,
  };

  const borderColor = {
    success: "border-emerald-500/20",
    info: "border-blue-500/20",
    error: "border-red-500/20",
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={`fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 flex items-center gap-3 rounded-2xl border ${borderColor[type]} bg-card/90 px-5 py-3 shadow-2xl backdrop-blur-xl`}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5">
            {icon[type]}
          </div>
          <span className="text-sm font-medium">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
