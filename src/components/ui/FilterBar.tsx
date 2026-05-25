"use client";

import type { DateRange } from "@/repositories/server/analyticsRepository";
import { useUIStore } from "@/stores/uiStore";

const RANGES: { label: string; value: DateRange }[] = [
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
];

export function FilterBar() {
  const dateRange = useUIStore((s) => s.dateRange);
  const setDateRange = useUIStore((s) => s.setDateRange);

  return (
    <div className="flex gap-2">
      {RANGES.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => setDateRange(value)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            dateRange === value
              ? "bg-indigo-600 text-white"
              : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
