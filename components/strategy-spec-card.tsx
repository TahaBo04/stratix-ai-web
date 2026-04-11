import type { StrategySpec } from "@/types/strategy";

export function StrategySpecCard({ spec }: { spec: StrategySpec | null }) {
  if (!spec) {
    return (
      <div className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <div className="rounded-[1.5rem] border border-dashed border-graphite/15 bg-canvas p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Structured StrategySpec</p>
          <h3 className="mt-3 text-2xl font-semibold">No interpreted strategy yet</h3>
          <p className="mt-3 max-w-2xl text-sm text-graphite/65">
            Interpret a prompt to generate a validated JSON strategy before you save or run a backtest.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Structured StrategySpec</p>
          <h3 className="mt-2 text-2xl font-semibold">{spec.name}</h3>
          <p className="mt-2 text-sm text-graphite/65">{spec.explanation}</p>
        </div>
        <span className="rounded-full border border-signal/25 bg-signal/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-signal">
          {spec.status}
        </span>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-canvas p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Market</p>
          <p className="mt-2 font-semibold">{spec.asset.symbol} · {spec.asset.market} · {spec.timeframe}</p>
          <p className="mt-2 text-sm text-graphite/65">Direction: {spec.direction}</p>
        </div>
        <div className="rounded-2xl bg-canvas p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Risk</p>
          <p className="mt-2 font-semibold">RR {String(spec.risk.risk_reward_ratio)} · Stop {String(spec.risk.stop_loss_value)}%</p>
          <p className="mt-2 text-sm text-graphite/65">Costs: {String(spec.costs.fees_bps)} bps fee, {String(spec.costs.slippage_bps)} bps slippage</p>
        </div>
      </div>
      <div className="mt-6">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Assumptions</p>
        <ul className="mt-3 space-y-2 text-sm text-graphite/70">
          {spec.assumptions.map((assumption) => (
            <li key={assumption} className="rounded-xl border border-graphite/10 bg-canvas px-3 py-2">{assumption}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
