import { MetricGrid } from "@/components/metric-grid";
import { dashboardMetrics } from "@/lib/demo-data";

export default function SharedResultPage() {
  return (
    <div className="min-h-screen bg-canvas px-6 py-12 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Shared backtest</p>
          <h1 className="mt-2 text-3xl font-semibold">RSI Mean Reversion BTCUSDT 1H</h1>
        </section>
        <MetricGrid items={dashboardMetrics} />
      </div>
    </div>
  );
}
