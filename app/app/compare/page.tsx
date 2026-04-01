export default function ComparePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run A</p>
        <h2 className="mt-2 text-2xl font-semibold">RSI Mean Reversion BTCUSDT 1H</h2>
        <div className="mt-6 h-72 rounded-[1.25rem] bg-canvas" />
      </section>
      <section className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Run B</p>
        <h2 className="mt-2 text-2xl font-semibold">EMA Trend EURUSD 4H</h2>
        <div className="mt-6 h-72 rounded-[1.25rem] bg-canvas" />
      </section>
    </div>
  );
}
