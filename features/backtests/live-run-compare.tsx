"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { apiGet } from "@/lib/api/client";

type CompareResponse = {
  baseline_run: { id: string; status: string; asset_symbol: string; timeframe: string };
  candidate_run: { id: string; status: string; asset_symbol: string; timeframe: string };
  comparison: {
    metrics: Array<{
      key: string;
      label: string;
      baseline_value: number;
      candidate_value: number;
      delta: number;
    }>;
  };
};

export function LiveRunCompare() {
  const searchParams = useSearchParams();
  const baseRunId = searchParams.get("a");
  const candidateRunId = searchParams.get("b");
  const [comparison, setComparison] = useState<CompareResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!baseRunId || !candidateRunId) {
      setComparison(null);
      setError("Add `?a=<baseline-run-id>&b=<candidate-run-id>` to compare two completed runs.");
      return;
    }

    let cancelled = false;

    async function loadComparison() {
      try {
        if (!baseRunId || !candidateRunId) {
          return;
        }
        const nextComparison = await apiGet<CompareResponse>(
          `/v1/runs/compare?base_run_id=${encodeURIComponent(baseRunId)}&candidate_run_id=${encodeURIComponent(candidateRunId)}`
        );
        if (!cancelled) {
          setComparison(nextComparison);
          setError(null);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Unable to compare runs.");
        }
      }
    }

    void loadComparison();

    return () => {
      cancelled = true;
    };
  }, [baseRunId, candidateRunId]);

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run comparison</p>
        <h1 className="mt-2 text-3xl font-semibold">Compare two completed runs</h1>
        <p className="mt-3 text-sm text-graphite/65">
          Use the compare endpoint-backed view to inspect before/after run deltas without relying on demo placeholders.
        </p>
        {error ? <p className="mt-4 text-sm text-ember">{error}</p> : null}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run A</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {comparison ? `${comparison.baseline_run.asset_symbol} · ${comparison.baseline_run.timeframe}` : "Awaiting baseline run"}
          </h2>
          <p className="mt-3 text-sm text-graphite/65">{comparison?.baseline_run.id ?? baseRunId ?? "--"}</p>
        </section>
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run B</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {comparison ? `${comparison.candidate_run.asset_symbol} · ${comparison.candidate_run.timeframe}` : "Awaiting candidate run"}
          </h2>
          <p className="mt-3 text-sm text-graphite/65">{comparison?.candidate_run.id ?? candidateRunId ?? "--"}</p>
        </section>
      </div>
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Metric deltas</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(comparison?.comparison.metrics ?? []).map((metric) => (
            <article key={metric.key} className="rounded-[1.35rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-graphite/45">{metric.label}</p>
              <p className="mt-3 text-sm font-semibold text-graphite/65">A: {metric.baseline_value.toFixed(2)}</p>
              <p className="mt-2 text-2xl font-semibold">B: {metric.candidate_value.toFixed(2)}</p>
              <p className={`mt-2 text-sm font-medium ${metric.delta >= 0 ? "text-signal" : "text-ember"}`}>
                Delta: {metric.delta >= 0 ? "+" : ""}{metric.delta.toFixed(2)}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
