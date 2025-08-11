import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "./ui/badge";

function getLevel(score) {
  if (score < 35) return { label: "Düşük", color: "green", hex: "#28A745" };
  if (score < 65) return { label: "Orta", color: "yellow", hex: "#FFC107" };
  if (score < 85) return { label: "Yüksek", color: "orange", hex: "#FD7E14" };
  return { label: "Çok Yüksek", color: "red", hex: "#E30613" };
}

export default function ResultCard({ visible, score, missingItems, children }) {
  const level = getLevel(score);
  const gradient =
    level.color === "green"
      ? "from-[#F2FBF6] via-[#F9FFFC] to-white"
      : level.color === "yellow"
      ? "from-[#FFF9E6] via-[#FFFDF4] to-white"
      : level.color === "orange"
      ? "from-[#FFF3EA] via-[#FFF8F3] to-white"
      : "from-[#FFECEF] via-[#FFF6F7] to-white";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          className={`rounded-2xl border border-gray-100 bg-gradient-to-br ${gradient} p-6 shadow-lg`}
        >
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="text-xs uppercase tracking-wider text-gray-500">Risk Skoru</div>
              <motion.div
                key={score}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="text-4xl font-bold text-gray-900"
              >
                %{score}
              </motion.div>
              <div className="mt-2">
                <Badge color={level.color}>{level.label}</Badge>
              </div>
            </div>
            <div className="max-w-xl">
              <div className="text-sm font-semibold text-gray-800">Eksikler</div>
              {missingItems.length === 0 ? (
                <div className="text-sm text-gray-600">Belirgin eksik bulunmadı.</div>
              ) : (
                <ul className="mt-1 space-y-1 text-sm text-gray-700">
                  {missingItems.map((m, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span>•</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="mt-5 border-t border-gray-200 pt-5">
            <div className="text-sm font-semibold text-gray-800">Yapay Zekâ Önerileri</div>
            <div className="mt-2">{children}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

