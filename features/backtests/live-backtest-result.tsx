"use client";

import { useEffect, useMemo, useState } from "react";

import { CodePreview } from "@/components/code-preview";
import { LineChart } from "@/components/line-chart";
import { PriceSnapshotChart } from "@/components/price-snapshot-chart";
import { TradeTable } from "@/components/trade-table";
import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import { formatCurrency, formatPercent, formatSignedCurrency, formatUtcDateTime } from "@/lib/format";
import type { UserPreferences, PriceChartType } from "@/types/preferences";
import type { RefineStrategyResponse } from "@/types/refinement";

type BacktestRun = {
  id: string;
  status: string;
  error_message?: string | null;
  asset_symbol: string;
  timeframe: string;
  initial_capital: number;
  started_at?: string | null;
  completed_at?: string | null;
};

type BacktestResult = {
  run: BacktestRun;
  metrics: Array<{ key: string; label: string; display_value: string }>;
  summary: Record<string, unknown>;
  generated_python: string;
  price_series: Array<{
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
  }>;
  equity_curve: Array<{
    timestamp: string;
    value: number;
  }>;
  drawdown_curve: Array<{
    timestamp: string;
    value: number;
  }>;
  trade_markers: Array<{
    timestamp: string;
    side: string;
    price: number;
    marker_type: string;
  }>;
  trades: Array<{
    side: string;
    entry_time: string;
    entry_price: number;
    exit_time: string;
    exit_price: number;
    pnl: number;
    exit_reason: string;
  }>;
};

export function LiveBacktestResult({ runId }: { runId: string }) {
  const [mounted, setMounted] = useState(false);
  const [run, setRun] = useState<BacktestRun | null>(null);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [refinement, setRefinement] = useState<RefineStrategyResponse | null>(null);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<PriceChartType>("candles");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    let cancelled = false;

    async function loadPreferences() {
      try {
        const preferences = await apiGet<UserPreferences>("/v1/me/preferences");
        if (!cancelled) {
          setChartType(preferences.price_chart_type);
        }
      } catch {
        if (!cancelled) {
          setChartType("candles");
        }
      }
    }

    void loadPreferences();

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    let cancelled = false;
    let intervalId: number | undefined;

    async function loadRun() {
      try {
        const nextRun = await apiGet<BacktestRun>(`/v1/backtests/${runId}`);
        if (cancelled) {
          return;
        }
        setRun(nextRun);
        setError(null);
        if (nextRun.status === "completed") {
          const nextResult = await apiGet<BacktestResult>(`/v1/backtests/${runId}/results`);
          if (!cancelled) {
            setResult(nextResult);
          }
        }
        if (nextRun.status === "failed" && !cancelled) {
          setResult(null);
        }
        if (nextRun.status === "completed" || nextRun.status === "failed") {
          if (intervalId) {
            window.clearInterval(intervalId);
          }
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Unable to load run");
        }
      }
    }

    void loadRun();
    intervalId = window.setInterval(loadRun, 2000);

    return () => {
      cancelled = true;
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, [mounted, runId]);

  useEffect(() => {
    setRefinement(null);
    setRefineError(null);
  }, [runId]);

  async function handleChartTypeChange(nextType: PriceChartType) {
    setChartType(nextType);
    try {
      await apiPatch<UserPreferences>("/v1/me/preferences", {
        price_chart_type: nextType,
      });
    } catch {
      // Keep the local selection even if persistence is temporarily unavailable.
    }
  }

  async function handleRefine() {
    setRefining(true);
    setRefineError(null);
    try {
      const nextRefinement = await apiPost<RefineStrategyResponse>(`/v1/backtests/${runId}/refine`, {
        max_evaluations: 36,
      });
      setRefinement(nextRefinement);
    } catch (caught) {
      setRefineError(caught instanceof Error ? caught.message : "Unable to run STRATIX Pro refinement.");
    } finally {
      setRefining(false);
    }
  }

  function summaryNumber(key: string): number {
    const value = result?.summary[key];
    return typeof value === "number" ? value : 0;
  }

  const cards = useMemo(() => {
    if (result) {
      return result.metrics.map((item) => ({
        label: item.label,
        value: item.display_value
      }));
    }
    return [
      { label: "Status", value: run?.status ?? "loading" },
      { label: "Initial Capital", value: run ? formatCurrency(run.initial_capital, 0) : "..." },
      { label: "Trades", value: "0" },
      { label: "PnL", value: "--" }
    ];
  }, [result, run]);

  const rows = useMemo(() => {
    if (!result) {
      return [];
    }
    return result.trades.map((trade) => ({
      side: trade.side,
      entry: trade.entry_time,
      entryPrice: trade.entry_price.toFixed(4),
      exit: trade.exit_time,
      exitPrice: trade.exit_price.toFixed(4),
      pnl: formatSignedCurrency(trade.pnl, 2),
      reason: trade.exit_reason
      }));
  }, [result]);

  const executionFacts = useMemo(() => {
    const summary = result?.summary ?? {};
    const lastEquityPoint = result?.equity_curve.at(-1);
    const lastDrawdownPoint = result?.drawdown_curve.at(-1);

    return [
      { label: "Run ID", value: runId },
      { label: "Status", value: run?.status ?? "loading" },
      { label: "Initial capital", value: run ? formatCurrency(run.initial_capital, 0) : "..." },
      { label: "Ending equity", value: lastEquityPoint ? formatCurrency(lastEquityPoint.value, 2) : "--" },
      { label: "Trade count", value: String(result?.trades.length ?? 0) },
      { label: "Profit factor", value: String(summary.profit_factor ?? "--") },
      { label: "Current drawdown", value: lastDrawdownPoint ? formatPercent(lastDrawdownPoint.value, 2) : "--" },
      { label: "Completed", value: run?.completed_at ? formatUtcDateTime(run.completed_at) : "--" }
    ];
  }, [result, run, runId]);

  const statusTone = run?.status === "failed" ? "text-ember border-ember/20 bg-ember/10" : "text-copper border-copper/20 bg-copper/10";
  const explanation = error
    ? error
    : run?.status === "failed"
      ? run.error_message ?? "This run failed before result serialization completed. The UI will stop showing demo metrics and wait for the next valid run."
      : "The results page polls the FastAPI backend until the worker completes the run.";
  const shouldOfferRefinement = run?.status === "completed" && summaryNumber("win_rate") < 50;
  const comparisonMetrics = refinement?.comparison.metrics.filter((metric) => ["total_pnl", "win_rate", "max_drawdown_pct", "sharpe_ratio"].includes(metric.key)) ?? [];

  if (!mounted) {
    return (
      <div className="space-y-6">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Live Backtest</p>
          <div className="mt-4 h-10 w-64 animate-pulse rounded-2xl bg-canvas" />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-[1.35rem] border border-graphite/10 bg-canvas" />
            ))}
          </div>
        </section>
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <div className="h-[420px] animate-pulse rounded-[1.5rem] bg-canvas" />
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Live Backtest</p>
            <h2 className="mt-2 text-3xl font-semibold">{run ? `${run.asset_symbol} · ${run.timeframe}` : "Loading run..."}</h2>
            <p className="mt-3 text-sm text-graphite/65">{explanation}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-graphite/10 bg-canvas px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-graphite/70">
                Simple service baseline
              </span>
              {refinement ? (
                <span className="rounded-full border border-signal/20 bg-signal/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-signal">
                  Pro candidate ready
                </span>
              ) : null}
            </div>
          </div>
          <span className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${statusTone}`}>
            {run?.status ?? "loading"}
          </span>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((item) => (
            <article key={item.label} className="rounded-[1.35rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-graphite/45">{item.label}</p>
              <p className="mt-3 text-2xl font-semibold">{item.value}</p>
            </article>
          ))}
        </div>
        {run?.status === "completed" ? (
          <div className="mt-6 rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-graphite/45">Product split</p>
                <h3 className="mt-2 text-xl font-semibold">Simple backtest first, Pro refinement when needed</h3>
                <p className="mt-2 max-w-2xl text-sm text-graphite/65">
                  STRATIX AI keeps the baseline run deterministic, then offers bounded optimization only when the current edge looks weak.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleRefine()}
                disabled={refining || !shouldOfferRefinement}
                className="rounded-full bg-graphite px-5 py-3 text-sm font-semibold text-canvas transition hover:bg-graphite/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {refining ? "Refining..." : "Refine Strategy"}
              </button>
            </div>
            <div className="mt-4 rounded-2xl border border-graphite/10 bg-white px-4 py-3 text-sm text-graphite/65">
              {shouldOfferRefinement
                ? `Win rate is ${formatPercent(summaryNumber("win_rate"), 2)}, so STRATIX Pro refinement is available for this run.`
                : "Refinement unlocks automatically when win rate falls below 50% on the completed baseline run."}
            </div>
            {refineError ? <p className="mt-4 text-sm text-ember">{refineError}</p> : null}
          </div>
        ) : null}
      </section>
      {refinement ? (
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">STRATIX Pro</p>
              <h3 className="mt-2 text-2xl font-semibold">Before and after refinement</h3>
              <p className="mt-3 max-w-3xl text-sm text-graphite/65">{refinement.recommendation}</p>
            </div>
            <button
              type="button"
              onClick={() => window.location.assign(`/app/backtests/${refinement.optimized_run.id}`)}
              className="rounded-full border border-graphite/10 bg-canvas px-5 py-3 text-sm font-semibold text-graphite transition hover:border-copper"
            >
              Open optimized run
            </button>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {comparisonMetrics.map((metric) => (
              <article key={metric.key} className="rounded-[1.35rem] border border-graphite/10 bg-canvas p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-graphite/45">{metric.label}</p>
                <p className="mt-3 text-lg font-semibold text-graphite/65">Before: {metric.baseline_value.toFixed(2)}</p>
                <p className="mt-2 text-2xl font-semibold">After: {metric.candidate_value.toFixed(2)}</p>
                <p className={`mt-2 text-sm font-medium ${metric.delta >= 0 ? "text-signal" : "text-ember"}`}>
                  Delta: {metric.delta >= 0 ? "+" : ""}{metric.delta.toFixed(2)}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_420px]">
            <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Optimization summary</p>
              <h4 className="mt-2 text-lg font-semibold">{refinement.plan.objective}</h4>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {refinement.plan.variables.map((variable) => (
                  <div key={variable.key} className="rounded-[1.1rem] border border-graphite/10 bg-white px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-graphite/45">{variable.label}</p>
                    <p className="mt-2 text-sm font-medium text-graphite/75">
                      Current {variable.current_value} | Bounds {variable.min_value} to {variable.max_value} | Step {variable.step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Execution facts</p>
              <div className="mt-4 space-y-3 text-sm text-graphite/70">
                <p><span className="font-semibold text-graphite">Algorithm:</span> {refinement.plan.algorithm}</p>
                <p><span className="font-semibold text-graphite">Planner source:</span> {refinement.plan.source}</p>
                <p><span className="font-semibold text-graphite">Seed:</span> {refinement.plan.seed}</p>
                <p><span className="font-semibold text-graphite">Budget:</span> {refinement.plan.max_evaluations} evaluations</p>
                <p><span className="font-semibold text-graphite">Optimized strategy:</span> {refinement.optimized_strategy.name}</p>
                <p><span className="font-semibold text-graphite">Optimized run ID:</span> {refinement.optimized_run.id}</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_420px]">
        <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <div className="space-y-4">
            <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Market Chart</p>
                <div className="inline-flex rounded-full border border-graphite/10 bg-white p-1 text-xs font-semibold uppercase tracking-[0.16em] text-graphite/55">
                  {(["candles", "line"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => void handleChartTypeChange(option)}
                      className={`rounded-full px-3 py-2 transition ${
                        chartType === option
                          ? "bg-graphite text-canvas"
                          : "text-graphite/55 hover:bg-canvas hover:text-graphite"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              <PriceSnapshotChart
                prices={result?.price_series ?? []}
                markers={result?.trade_markers ?? []}
                chartType={chartType}
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Equity Curve</p>
                <LineChart
                  points={result?.equity_curve ?? []}
                  strokeColor="#1ca97c"
                  fillTopColor="rgba(28,169,124,0.28)"
                  fillBottomColor="rgba(28,169,124,0.03)"
                  emptyLabel="Equity curve will appear when a completed run has serialized equity points"
                  valuePrefix="$"
                />
              </div>
              <div className="rounded-[1.5rem] border border-graphite/10 bg-canvas p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Execution Snapshot</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {executionFacts.map((fact) => (
                    <div key={fact.label} className="rounded-[1.1rem] border border-graphite/10 bg-white px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-graphite/45">{fact.label}</p>
                      <p className="mt-2 text-sm font-medium text-graphite/75 break-all">{fact.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Drawdown Curve</p>
                  <LineChart
                    points={result?.drawdown_curve ?? []}
                    strokeColor="#a35f2b"
                    fillTopColor="rgba(163,95,43,0.22)"
                    fillBottomColor="rgba(163,95,43,0.02)"
                    emptyLabel="Drawdown curve unavailable until the run completes"
                    valueSuffix="%"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        <CodePreview code={result?.generated_python ?? "Waiting for generated strategy preview..."} />
      </div>
      <TradeTable rows={rows} />
    </div>
  );
}
