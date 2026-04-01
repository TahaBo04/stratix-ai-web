import Link from "next/link";

import { heroMetrics } from "@/lib/demo-data";

export function MarketingHero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-graphite/10 bg-white px-6 py-10 shadow-panel lg:px-10 lg:py-14">
      <div className="absolute inset-0 bg-grid bg-[length:32px_32px] opacity-30" />
      <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-copper">AI-powered strategy engineering</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-graphite lg:text-6xl">
            Turn plain-English trading ideas into validated backtests and investor-grade dashboards.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite/68">
            STRATIX AI parses strategy prompts into a strict JSON spec, compiles deterministic trading logic, runs a historical backtest, and returns clean metrics, charts, and trade history without executing raw AI code.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/app/strategies/new" className="rounded-full bg-graphite px-6 py-3 text-sm font-semibold text-canvas transition hover:bg-graphite/90">Try the Builder</Link>
            <Link href="/register" className="rounded-full border border-graphite/15 px-6 py-3 text-sm font-semibold text-graphite transition hover:bg-canvas">Create Account</Link>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-graphite/10 bg-canvas p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Example prompt</p>
            <p className="mt-4 text-lg font-medium leading-8 text-graphite">Buy when RSI &lt; 30 and sell when RSI &gt; 70 on BTCUSDT 1H with 1:2 risk reward.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {heroMetrics.map((item) => (
              <div key={item.label} className="rounded-[1.5rem] border border-graphite/10 bg-graphite p-5 text-canvas">
                <p className="text-xs uppercase tracking-[0.2em] text-canvas/55">{item.label}</p>
                <p className="mt-3 text-2xl font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
