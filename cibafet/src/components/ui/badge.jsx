import React from "react";
import { cn } from "../../lib/utils";

export function Badge({ children, color = "gray", className }) {
  const colorMap = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-[#E7F6EE] text-[#28A745]",
    yellow: "bg-[#FFF6DB] text-[#CC9A00]",
    red: "bg-[#FFE7EA] text-[#E30613]",
    orange: "bg-[#FFF0E6] text-[#FD7E14]",
    blue: "bg-blue-100 text-blue-700",
    indigo: "bg-indigo-100 text-indigo-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        colorMap[color] ?? colorMap.gray,
        className
      )}
    >
      {children}
    </span>
  );
}

