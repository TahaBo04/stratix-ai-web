export default function AdminPage() {
  return (
    <div className="min-h-screen bg-canvas px-6 py-12 lg:px-10">
      <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Admin Console</p>
        <h1 className="mt-2 text-3xl font-semibold">Worker health, job logs, and AI traces</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.4rem] bg-canvas p-5">OpenAI configured</div>
          <div className="rounded-[1.4rem] bg-canvas p-5">Queue depth</div>
          <div className="rounded-[1.4rem] bg-canvas p-5">Failed jobs</div>
        </div>
      </div>
    </div>
  );
}
