import Link from "next/link";

import { MetricGrid } from "@/components/metric-grid";
import { dashboardMetrics, recentStrategies } from "@/lib/demo-data";

export default function AppHomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Overview</p>
            <h2 className="mt-2 text-3xl font-semibold">Build, run, and compare strategies from one workspace.</h2>
          </div>
          <Link href="/app/strategies/new" className="rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas">New Strategy</Link>
        </div>
      </section>
      <MetricGrid items={dashboardMetrics} />
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Recent strategies</p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {recentStrategies.map((item) => (
            <article key={item.id} className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full border border-graphite/10 bg-white px-3 py-1 text-xs uppercase tracking-[0.16em] text-graphite/60">{item.status}</span>
                <span className="text-xs uppercase tracking-[0.16em] text-graphite/45">{item.symbol}</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{item.name}</h3>
              <p className="mt-2 text-sm text-graphite/65">Timeframe {item.timeframe}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
