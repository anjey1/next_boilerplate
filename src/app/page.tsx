import { AnalyticsChart } from "@/components/features/AnalyticsChart";
import { FilterBar } from "@/components/ui/FilterBar";

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Sales Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">Revenue and order trends over time</p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Overview</h2>
          <FilterBar />
        </div>
        <AnalyticsChart />
      </div>
    </main>
  );
}
