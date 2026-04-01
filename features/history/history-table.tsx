import { historyRows } from "@/lib/demo-data";

export function HistoryTable() {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-graphite/10 bg-white shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run history</p>
          <h2 className="mt-2 text-2xl font-semibold">Saved strategies and reruns</h2>
        </div>
        <div className="rounded-full border border-graphite/10 bg-canvas px-4 py-2 text-sm text-graphite/60">Search, filter, compare</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-canvas text-graphite/55">
            <tr>
              <th className="px-6 py-3 font-medium">Strategy</th>
              <th className="px-6 py-3 font-medium">Run ID</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">PnL</th>
              <th className="px-6 py-3 font-medium">Max DD</th>
              <th className="px-6 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {historyRows.map((row) => (
              <tr key={row.runId} className="border-t border-line/70">
                <td className="px-6 py-4 font-medium text-graphite">{row.strategy}</td>
                <td className="px-6 py-4 text-graphite/65">{row.runId}</td>
                <td className="px-6 py-4"><span className="rounded-full border border-graphite/10 bg-canvas px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-graphite/70">{row.status}</span></td>
                <td className="px-6 py-4 font-semibold">{row.pnl}</td>
                <td className="px-6 py-4 text-graphite/65">{row.drawdown}</td>
                <td className="px-6 py-4 text-graphite/65">{row.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
