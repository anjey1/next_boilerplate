import { NextRequest, NextResponse } from "next/server";
import { analyticsRepository, type ChartDataPoint, type DateRange } from "@/repositories/server/analyticsRepository";

const VALID_RANGES: DateRange[] = ["7d", "30d", "90d"];

export interface AnalyticsResponse {
  data: ChartDataPoint[];
  range: DateRange;
}

export async function GET(request: NextRequest): Promise<NextResponse<AnalyticsResponse | { error: string }>> {
  const range = request.nextUrl.searchParams.get("range") ?? "30d";

  if (!VALID_RANGES.includes(range as DateRange)) {
    return NextResponse.json({ error: `Invalid range. Must be one of: ${VALID_RANGES.join(", ")}` }, { status: 400 });
  }

  const data = await analyticsRepository.getChartData(range as DateRange);

  return NextResponse.json({ data, range: range as DateRange });
}
