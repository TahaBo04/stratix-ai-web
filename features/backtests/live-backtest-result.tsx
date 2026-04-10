"use client";

import { useEffect, useMemo, useState } from "react";

import { CodePreview } from "@/components/code-preview";
import { LineChart } from "@/components/line-chart";
import { PriceSnapshotChart } from "@/components/price-snapshot-chart";
import { TradeTable } from "@/components/trade-table";
import { apiGet, apiPatch } from "@/lib/api/client";
import { formatCurrency, formatPercent, formatSignedCurrency, formatUtcDateTime } from "@/lib/format";
import type { UserPreferences, PriceChartType } from "@/types/preferences";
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
      </section>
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
