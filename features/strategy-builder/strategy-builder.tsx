"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { StrategySpecCard } from "@/components/strategy-spec-card";
import { apiPost } from "@/lib/api/client";
import { demoPrompt, demoSpec, examplePrompts } from "@/lib/demo-data";
import type { StrategySpec } from "@/types/strategy";

type InterpretResponse = {
  spec: StrategySpec;
  validation: {
    is_valid: boolean;
    warnings: Array<{ message: string }>;
    errors: Array<{ message: string }>;
  };
  source: "openai" | "heuristic";
};

export function StrategyBuilder() {
  const router = useRouter();
  const [prompt, setPrompt] = useState(demoPrompt);
  const [spec, setSpec] = useState<StrategySpec>(demoSpec);
  const [source, setSource] = useState<InterpretResponse["source"]>("heuristic");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [issues, setIssues] = useState<string[]>([]);
  const [saveState, setSaveState] = useState<string | null>(null);

  async function handleInterpret() {
    setLoading(true);
    setSaveState(null);
    try {
      const response = await apiPost<InterpretResponse>("/v1/strategies/interpret", { prompt });
      setSpec(response.spec);
      setSource(response.source);
      setIssues([...response.validation.errors.map((item) => item.message), ...response.validation.warnings.map((item) => item.message)]);
    } catch {
      setSpec(demoSpec);
      setSource("heuristic");
      setIssues(["API unavailable, showing seeded demo strategy output."]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveAndRun() {
    if (spec.missing_fields.length > 0 || spec.status !== "valid") {
      setSaveState("Resolve missing fields before running a backtest.");
      return;
    }
    setSubmitting(true);
    setSaveState(null);
    try {
      const strategy = await apiPost<{ id: string }>("/v1/strategies", {
        raw_prompt: prompt,
        spec
      });
      const run = await apiPost<{ id: string }>(`/v1/strategies/${strategy.id}/backtests`, {
        initial_capital: 10000,
        fees_bps: Number(spec.costs.fees_bps ?? 10),
        slippage_bps: Number(spec.costs.slippage_bps ?? 5)
      });
      router.push(`/app/backtests/${run.id}`);
    } catch (caught) {
      setSaveState(caught instanceof Error ? caught.message : "Unable to save and run strategy.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_420px]">
      <div className="space-y-6">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Prompt Builder</p>
              <h2 className="mt-2 text-2xl font-semibold">Describe the strategy in plain English</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleInterpret} disabled={loading || submitting} className="rounded-full border border-graphite/15 bg-canvas px-5 py-3 text-sm font-semibold text-graphite transition hover:border-copper disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Parsing..." : "Interpret Strategy"}
              </button>
              <button onClick={handleSaveAndRun} disabled={loading || submitting} className="rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas transition hover:bg-graphite/90 disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? "Launching..." : "Save & Run Backtest"}
              </button>
            </div>
          </div>
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="mt-6 min-h-[220px] w-full rounded-[1.5rem] border border-graphite/10 bg-canvas px-5 py-4 text-base outline-none transition focus:border-copper" />
          {saveState ? <p className="mt-4 text-sm text-ember">{saveState}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {examplePrompts.map((example) => (
              <button key={example} onClick={() => setPrompt(example)} className="rounded-full border border-graphite/10 px-4 py-2 text-left text-sm text-graphite/70 transition hover:border-copper/40 hover:text-graphite">
                {example}
              </button>
            ))}
          </div>
        </section>
        <StrategySpecCard spec={spec} />
      </div>
      <aside className="space-y-6">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Interpreter status</p>
          <h3 className="mt-2 text-xl font-semibold">Validation and assumptions</h3>
          <div className="mt-4 rounded-2xl bg-canvas p-4 text-sm text-graphite/70">
            <p><span className="font-semibold text-graphite">Source:</span> {source}</p>
            <p className="mt-2"><span className="font-semibold text-graphite">Symbol:</span> {spec.asset.symbol}</p>
            <p className="mt-2"><span className="font-semibold text-graphite">Timeframe:</span> {spec.timeframe}</p>
            <p className="mt-2"><span className="font-semibold text-graphite">Status:</span> {spec.status}</p>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-graphite/65">
            {issues.length ? issues.map((issue) => <li key={issue} className="rounded-xl border border-graphite/10 bg-canvas px-3 py-2">{issue}</li>) : <li className="rounded-xl border border-signal/20 bg-signal/10 px-3 py-2 text-signal">No blocking validation issues.</li>}
          </ul>
        </section>
        <section className="rounded-[1.75rem] border border-graphite/10 bg-graphite p-6 text-canvas shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-canvas/55">Execution defaults</p>
          <div className="mt-4 space-y-4 text-sm leading-7 text-canvas/78">
            <p>Entry timing: next candle open</p>
            <p>One position at a time</p>
            <p>Local seed datasets for crypto and forex</p>
            <p>Display-only Python generation from validated JSON</p>
          </div>
        </section>
      </aside>
    </div>
  );
}
