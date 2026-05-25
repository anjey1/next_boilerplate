"use client";

import dynamic from "next/dynamic";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAnalyticsData } from "@/hooks/useAnalyticsData";
import type { ChartData, ChartOptions } from "chart.js";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const Bar = dynamic(() => import("react-chartjs-2").then((m) => m.Bar), { ssr: false });

export function SessionsChart() {
  const { data, isLoading, isError, error } = useAnalyticsData();

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={error?.message ?? "Failed to load sessions."} />;
  if (data.length === 0)
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        No data available for this period.
      </div>
    );

  const totalSessions = data.reduce((sum, d) => sum + d.sessions, 0);
  const avgSessions = Math.round(totalSessions / data.length);
  const maxSessions = Math.max(...data.map((d) => d.sessions));

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` Sessions: ${ctx.parsed.y}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: maxSessions + Math.ceil(maxSessions * 0.1),
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: { precision: 0 },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        data: data.map((d) => d.sessions),
        backgroundColor: "rgba(139, 92, 246, 0.7)",
        borderColor: "rgb(139, 92, 246)",
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Sessions" value={totalSessions.toLocaleString()} />
        <StatCard label="Daily Average" value={avgSessions.toLocaleString()} />
        <StatCard label="Peak Day" value={maxSessions.toLocaleString()} />
      </div>
      <div className="h-72">
        <Bar data={chartData} options={chartOptions} />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-violet-50 px-4 py-3 ring-1 ring-violet-100">
      <p className="text-xs font-medium text-violet-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-violet-900">{value}</p>
    </div>
  );
}
