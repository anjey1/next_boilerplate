import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnalyticsResponse } from "@/app/api/analytics/route";
import { useAnalyticsData } from "@/hooks/useAnalyticsData";
import { useUIStore } from "@/stores/uiStore";

const mockData: AnalyticsResponse = {
  range: "30d",
  data: [
    { date: "2024-01-01", revenue: 10000, orders: 5, sessions: 120 },
    { date: "2024-01-02", revenue: 15000, orders: 7, sessions: 200 },
  ],
};

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useAnalyticsData", () => {
  beforeEach(() => {
    useUIStore.setState({ dateRange: "30d" });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(mockData), { status: 200 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns loading state initially", () => {
    const { result } = renderHook(() => useAnalyticsData(), { wrapper });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toEqual([]);
  });

  it("returns data after successful fetch", async () => {
    const { result } = renderHook(() => useAnalyticsData(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data[0].revenue).toBe(10000);
    expect(result.current.isError).toBe(false);
  });

  it("fetches with correct range from Zustand store", async () => {
    useUIStore.setState({ dateRange: "7d" });

    const { result } = renderHook(() => useAnalyticsData(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetch).toHaveBeenCalledWith("/api/analytics?range=7d");
  });

  it("returns error state on fetch failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 500, statusText: "Internal Server Error" }),
    );

    const { result } = renderHook(() => useAnalyticsData(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.message).toContain("Internal Server Error");
    expect(result.current.data).toEqual([]);
  });
});
