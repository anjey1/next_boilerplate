import { create } from "zustand";
import type { DateRange } from "@/repositories/server/analyticsRepository";

const STORAGE_KEY = "dateRange";
const VALID_RANGES: DateRange[] = ["7d", "30d", "90d"];

interface UIState {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  hydrate: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  dateRange: "30d",
  setDateRange: (range) => {
    localStorage.setItem(STORAGE_KEY, range);
    set({ dateRange: range });
  },
  hydrate: () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (VALID_RANGES.includes(stored as DateRange)) {
      set({ dateRange: stored as DateRange });
    }
  },
}));
