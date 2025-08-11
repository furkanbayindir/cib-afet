import React from "react";
import { cn } from "../../lib/utils";

export function Tabs({ tabs, active, onChange }) {
  return (
    <div>
      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-all border",
              active === t.value
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            )}
          >
            <div className="flex items-center gap-2">{t.icon}{t.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

