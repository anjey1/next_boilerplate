import "server-only";
import { and, gte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { analyticsMetrics } from "@/db/schema";

export type DateRange = "7d" | "30d" | "90d";

export interface ChartDataPoint {
  date: string;
  revenue: number;
  orders: number;
  sessions: number;
}

function getStartDate(range: DateRange): string {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export const analyticsRepository = {
  async getChartData(range: DateRange): Promise<ChartDataPoint[]> {
    const startDate = getStartDate(range);

    const rows = await db
      .select({
        date: analyticsMetrics.date,
        metricType: analyticsMetrics.metricType,
        value: sql<number>`SUM(${analyticsMetrics.value})`,
      })
      .from(analyticsMetrics)
      .where(and(gte(analyticsMetrics.date, startDate)))
      .groupBy(analyticsMetrics.date, analyticsMetrics.metricType)
      .orderBy(analyticsMetrics.date);

    const map = new Map<string, ChartDataPoint>();

    for (const row of rows) {
      if (!map.has(row.date)) {
        map.set(row.date, { date: row.date, revenue: 0, orders: 0, sessions: 0 });
      }
      const point = map.get(row.date)!;
      if (row.metricType === "revenue") point.revenue = row.value;
      if (row.metricType === "orders") point.orders = row.value;
      if (row.metricType === "sessions") point.sessions = row.value;
    }

    return Array.from(map.values());
  },
};
