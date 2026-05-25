import { useQuery } from "@tanstack/react-query";
import type { AnalyticsResponse } from "@/app/api/analytics/route";
import type { DateRange } from "@/repositories/server/analyticsRepository";
import { useUIStore } from "@/stores/uiStore";

async function fetchAnalytics(range: DateRange): Promise<AnalyticsResponse> {
  const res = await fetch(`/api/analytics?range=${range}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch analytics: ${res.statusText}`);
  }
  return res.json() as Promise<AnalyticsResponse>;
}

export function useAnalyticsData() {
  const dateRange = useUIStore((s) => s.dateRange);

  const query = useQuery({
    queryKey: ["analytics", dateRange],
    queryFn: () => fetchAnalytics(dateRange),
    staleTime: 60_000,
  });

  return {
    data: query.data?.data ?? [],
    range: query.data?.range ?? dateRange,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
