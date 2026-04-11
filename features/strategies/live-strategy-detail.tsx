"use client";

import { useEffect, useState } from "react";

import { CodePreview } from "@/components/code-preview";
import { StrategySpecCard } from "@/components/strategy-spec-card";
import { apiGet } from "@/lib/api/client";
import type { StrategySpec } from "@/types/strategy";

type StrategyResponse = {
  id: string;
  name: string;
  raw_prompt: string;
  service_tier: "simple" | "pro";
  latest_version: {
    generated_python: string;
    spec: StrategySpec;
  };
};

export function LiveStrategyDetail({ strategyId }: { strategyId: string }) {
  const [strategy, setStrategy] = useState<StrategyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStrategy() {
      try {
        const nextStrategy = await apiGet<StrategyResponse>(`/v1/strategies/${strategyId}`);
        if (!cancelled) {
          setStrategy(nextStrategy);
          setError(null);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Unable to load strategy.");
        }
      }
    }

    void loadStrategy();

    return () => {
      cancelled = true;
    };
  }, [strategyId]);

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Strategy record</p>
        <h1 className="mt-2 text-3xl font-semibold">{strategy?.name ?? "Loading strategy..."}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full border border-graphite/10 bg-canvas px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-graphite/70">
            {strategy?.service_tier ?? "simple"}
          </span>
          <span className="rounded-full border border-graphite/10 bg-canvas px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-graphite/70">
            {strategyId}
          </span>
        </div>
        <p className="mt-4 text-sm text-graphite/65">{strategy?.raw_prompt ?? "Waiting for the linked strategy prompt..."}</p>
        {error ? <p className="mt-4 text-sm text-ember">{error}</p> : null}
      </section>
      <StrategySpecCard spec={strategy?.latest_version.spec ?? null} />
      <CodePreview code={strategy?.latest_version.generated_python ?? "Waiting for generated strategy preview..."} />
    </div>
  );
}
