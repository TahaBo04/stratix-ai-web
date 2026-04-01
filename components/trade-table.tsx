export function TradeTable({ rows }: { rows: Array<{ side: string; entry: string; entryPrice: string; exit: string; exitPrice: string; pnl: string; reason: string }> }) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-graphite/10 bg-white shadow-panel">
      <div className="border-b border-line px-6 py-4">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Trade History</p>
        <h3 className="mt-2 text-xl font-semibold">Executed trades</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-canvas text-graphite/55">
            <tr>
              <th className="px-6 py-3 font-medium">Side</th>
              <th className="px-6 py-3 font-medium">Entry</th>
              <th className="px-6 py-3 font-medium">Exit</th>
              <th className="px-6 py-3 font-medium">PnL</th>
              <th className="px-6 py-3 font-medium">Reason</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => (
                <tr key={`${row.entry}-${index}`} className="border-t border-line/70">
                  <td className="px-6 py-4 font-medium uppercase">{row.side}</td>
                  <td className="px-6 py-4 text-graphite/70">{row.entry} at {row.entryPrice}</td>
                  <td className="px-6 py-4 text-graphite/70">{row.exit} at {row.exitPrice}</td>
                  <td className="px-6 py-4 font-semibold">{row.pnl}</td>
                  <td className="px-6 py-4 text-graphite/60">{row.reason}</td>
                </tr>
              ))
            ) : (
              <tr className="border-t border-line/70">
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-graphite/50">
                  No executed trades to display yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
