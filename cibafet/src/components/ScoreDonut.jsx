import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ScoreDonut({ score = 0, size = 160, color = "#E30613" }) {
  const clamped = Math.max(0, Math.min(100, score));
  const angle = (clamped / 100) * 360;
  const bg = `conic-gradient(${color} ${angle}deg, #F1F5F9 ${angle}deg)`; // slate-100 remainder

  return (
    <div style={{ width: size, height: size }} className="relative">
      <div
        className="h-full w-full rounded-full"
        style={{ backgroundImage: bg }}
      />
      <div className="absolute inset-3 rounded-full bg-white shadow-inner" />
      <div className="absolute inset-0 grid place-items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={clamped}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <div className="text-xs uppercase tracking-wide text-gray-500">Risk</div>
            <div className="text-4xl font-extrabold text-gray-900">%{clamped}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

