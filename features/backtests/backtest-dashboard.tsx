import { CodePreview } from "@/components/code-preview";
import { MetricGrid } from "@/components/metric-grid";
import { TradeTable } from "@/components/trade-table";
import { codePreview, dashboardMetrics, tradeRows } from "@/lib/demo-data";

export function BacktestDashboard() {
  return (
    <div className="space-y-6">
      <MetricGrid items={dashboardMetrics} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_420px]">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Performance dashboard</p>
              <h2 className="mt-2 text-2xl font-semibold">Equity curve and price reaction</h2>
            </div>
            <span className="rounded-full border border-copper/20 bg-copper/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-copper">Backtest complete</span>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Equity Curve</p>
              <div className="mt-4 h-72 rounded-[1.25rem] bg-[radial-gradient(circle_at_top_left,_rgba(28,169,124,0.2),_transparent_55%),linear-gradient(180deg,_rgba(23,24,22,0.02),_rgba(23,24,22,0.06))]" />
            </div>
            <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Drawdown and Entry-Exit Map</p>
              <div className="mt-4 h-72 rounded-[1.25rem] bg-[radial-gradient(circle_at_top_right,_rgba(163,95,43,0.18),_transparent_52%),linear-gradient(180deg,_rgba(23,24,22,0.02),_rgba(23,24,22,0.06))]" />
            </div>
          </div>
        </section>
        <CodePreview code={codePreview} />
      </div>
      <TradeTable rows={tradeRows} />
    </div>
  );
}
