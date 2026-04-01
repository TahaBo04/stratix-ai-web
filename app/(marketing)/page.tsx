import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { MetricGrid } from "@/components/metric-grid";
import { MarketingHero } from "@/components/marketing/hero";
import { PageFrame } from "@/components/page-frame";
import { dashboardMetrics, examplePrompts } from "@/lib/demo-data";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PageFrame className="pt-8">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <BrandLogo />
          <nav className="flex flex-wrap gap-3 text-sm font-medium text-graphite/70">
            <Link href="/login" className="rounded-full border border-graphite/10 px-4 py-2">Login</Link>
            <Link href="/register" className="rounded-full bg-graphite px-4 py-2 text-canvas">Create Account</Link>
          </nav>
        </header>
        <div className="mt-8 space-y-8 pb-16">
          <MarketingHero />
          <MetricGrid items={dashboardMetrics} />
          <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <article className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">How it works</p>
              <div className="mt-6 space-y-4 text-sm leading-7 text-graphite/70">
                <p>1. Prompt to strict StrategySpec JSON via structured outputs.</p>
                <p>2. StrategySpec to validated internal rule tree and display-only Python preview.</p>
                <p>3. Backtest worker to metrics, trade logs, equity curve, and drawdown view.</p>
                <p>4. Dashboard for reruns, comparisons, and polished competition storytelling.</p>
              </div>
            </article>
            <article className="rounded-[1.75rem] border border-graphite/10 bg-graphite p-6 text-canvas shadow-panel">
              <p className="text-xs uppercase tracking-[0.2em] text-canvas/55">Prompt templates</p>
              <div className="mt-6 space-y-3">
                {examplePrompts.map((prompt) => (
                  <div key={prompt} className="rounded-[1.25rem] border border-white/10 bg-white/5 px-4 py-4 text-sm leading-7 text-canvas/82">{prompt}</div>
                ))}
              </div>
            </article>
          </section>
        </div>
      </PageFrame>
    </div>
  );
}
