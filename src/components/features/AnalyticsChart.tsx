"use client";

import dynamic from "next/dynamic";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAnalyticsData } from "@/hooks/useAnalyticsData";
import type { ChartData, ChartOptions } from "chart.js";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const Line = dynamic(() => import("react-chartjs-2").then((m) => m.Line), { ssr: false });

export function AnalyticsChart() {
  const { data, isLoading, isError, error } = useAnalyticsData();

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={error?.message ?? "Failed to load analytics."} />;
  if (data.length === 0)
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        No data available for this period.
      </div>
    );

  const maxOrders = Math.max(...data.map((d) => d.orders), 1);

  const chartOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top" },
      tooltip: {
        callbacks: {
          label(ctx) {
            if (ctx.dataset.label === "Revenue") {
              return ` Revenue: $${(ctx.parsed.y / 100).toFixed(2)}`;
            }
            return ` ${ctx.dataset.label}: ${ctx.parsed.y}`;
          },
        },
      },
    },
    scales: {
      yOrders: {
        type: "linear",
        position: "left",
        display: "auto",
        min: 0,
        max: maxOrders,
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: {
          color: "rgb(16, 185, 129)",
          stepSize: 1,
          precision: 0,
        },
      },
      yRevenue: {
        type: "linear",
        position: "right",
        display: "auto",
        beginAtZero: true,
        grid: { drawOnChartArea: false },
        ticks: {
          callback: (value) => `$${(Number(value) / 100).toFixed(0)}`,
          color: "rgb(99, 102, 241)",
        },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  const labels = data.map((d) => d.date);

  const chartData: ChartData<"line"> = {
    labels,
    datasets: [
      {
        label: "Revenue",
        data: data.map((d) => d.revenue),
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.3,
        yAxisID: "yRevenue",
      },
      {
        label: "Orders",
        data: data.map((d) => d.orders),
        borderColor: "rgb(16, 185, 129)",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        fill: true,
        tension: 0.3,
        yAxisID: "yOrders",
      },
    ],
  };

  return (
    <div className="h-80">
      <Line data={chartData} options={chartOptions} />
    </div>
  );
}
