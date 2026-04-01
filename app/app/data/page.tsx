const assets = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];

export default function DataPage() {
  return (
    <div className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
      <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Data coverage</p>
      <h2 className="mt-2 text-2xl font-semibold">Seeded asset universe</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {assets.map((asset) => (
          <div key={asset} className="rounded-[1.4rem] border border-graphite/10 bg-canvas p-5">
            <p className="text-lg font-semibold">{asset}</p>
            <p className="mt-2 text-sm text-graphite/65">Timeframes: 5m, 15m, 1h, 4h, 1d</p>
          </div>
        ))}
      </div>
    </div>
  );
}
