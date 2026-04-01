export function MetricGrid({ items }: { items: Array<{ label: string; value: string }> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article key={item.label} className="rounded-[1.5rem] border border-graphite/10 bg-white p-5 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">{item.label}</p>
          <p className="mt-4 text-3xl font-semibold text-graphite">{item.value}</p>
        </article>
      ))}
    </div>
  );
}
