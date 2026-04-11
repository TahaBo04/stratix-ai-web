"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { apiGet } from "@/lib/api/client";

type HistoryItem = {
  strategy_id: string;
  strategy_name: string;
  raw_prompt: string;
  service_tier: string;
  run_id: string;
  status: string;
  created_at: string;
  timeframe: string;
  asset_symbol: string;
  summary: Record<string, unknown>;
};

export function LiveHistoryTable() {
  const [rows, setRows] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await apiGet<HistoryItem[]>("/v1/history");
        setRows(response);
        setError(null);
      } catch (caught) {
        setRows([]);
        setError(caught instanceof Error ? caught.message : "Unable to load run history.");
      }
    }
    void loadHistory();
  }, []);

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-graphite/10 bg-white shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run History</p>
          <h2 className="mt-2 text-2xl font-semibold">Saved strategies and reruns</h2>
        </div>
        <div className="rounded-full border border-graphite/10 bg-canvas px-4 py-2 text-sm text-graphite/60">
          {error ? "History unavailable" : "Live API history"}
        </div>
      </div>
      {error ? (
        <div className="border-b border-line bg-ember/5 px-6 py-4 text-sm text-ember">
          {error}
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-canvas text-graphite/55">
            <tr>
              <th className="px-6 py-3 font-medium">Strategy</th>
              <th className="px-6 py-3 font-medium">Prompt</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Asset</th>
              <th className="px-6 py-3 font-medium">PnL</th>
              <th className="px-6 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.run_id} className="border-t border-line/70">
                <td className="px-6 py-4">
                  <Link href={`/app/strategies/${row.strategy_id}`} className="font-medium text-graphite transition hover:text-copper">
                    {row.strategy_name}
                  </Link>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-graphite/45">{row.service_tier}</p>
                </td>
                <td className="px-6 py-4 text-graphite/65">
                  <p className="max-w-sm">{row.raw_prompt}</p>
                  <Link href={`/app/backtests/${row.run_id}`} className="mt-1 block text-xs text-graphite/45 transition hover:text-copper">
                    {row.run_id}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <span className="rounded-full border border-graphite/10 bg-canvas px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-graphite/70">
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-graphite/65">{`${row.asset_symbol} ${row.timeframe}`.trim()}</td>
                <td className="px-6 py-4 font-semibold">{String(row.summary.total_pnl ?? "Pending")}</td>
                <td className="px-6 py-4 text-graphite/65">{row.created_at}</td>
              </tr>
            ))}
            {!rows.length && !error ? (
              <tr className="border-t border-line/70">
                <td colSpan={6} className="px-6 py-8 text-center text-graphite/60">
                  No strategies have been run yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
