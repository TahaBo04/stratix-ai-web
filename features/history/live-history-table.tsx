"use client";

import { useEffect, useState } from "react";

import { historyRows } from "@/lib/demo-data";
import { apiGet } from "@/lib/api/client";

type HistoryItem = {
  strategy_id: string;
  strategy_name: string;
  run_id: string;
  status: string;
  created_at: string;
  timeframe: string;
  asset_symbol: string;
  summary: Record<string, unknown>;
};

export function LiveHistoryTable() {
  const [rows, setRows] = useState<HistoryItem[]>([]);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await apiGet<HistoryItem[]>("/v1/history");
        setRows(response);
      } catch {
        setFallback(true);
      }
    }
    void loadHistory();
  }, []);

  const displayRows = fallback
    ? historyRows.map((item) => ({
        strategy_id: item.runId,
        strategy_name: item.strategy,
        run_id: item.runId,
        status: item.status,
        created_at: item.createdAt,
        timeframe: "-",
        asset_symbol: "-",
        summary: { total_pnl: item.pnl, max_drawdown_pct: item.drawdown }
      }))
    : rows;

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-graphite/10 bg-white shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run History</p>
          <h2 className="mt-2 text-2xl font-semibold">Saved strategies and reruns</h2>
        </div>
        <div className="rounded-full border border-graphite/10 bg-canvas px-4 py-2 text-sm text-graphite/60">
          {fallback ? "Showing seeded fallback data" : "Live API history"}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-canvas text-graphite/55">
            <tr>
              <th className="px-6 py-3 font-medium">Strategy</th>
              <th className="px-6 py-3 font-medium">Run ID</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Asset</th>
              <th className="px-6 py-3 font-medium">PnL</th>
              <th className="px-6 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row) => (
              <tr key={row.run_id} className="border-t border-line/70">
                <td className="px-6 py-4 font-medium text-graphite">{row.strategy_name}</td>
                <td className="px-6 py-4 text-graphite/65">{row.run_id}</td>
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
          </tbody>
        </table>
      </div>
    </div>
  );
}
