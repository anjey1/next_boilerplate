import { SessionsChart } from "@/components/features/SessionsChart";
import { FilterBar } from "@/components/ui/FilterBar";

export default function SessionsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Sessions Overview</h1>
        <p className="mt-1 text-sm text-gray-500">Daily visitor sessions over time</p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Traffic</h2>
          <FilterBar />
        </div>
        <SessionsChart />
      </div>
    </main>
  );
}
