export function CodePreview({ code }: { code: string }) {
  return (
    <div className="rounded-[1.75rem] border border-graphite/10 bg-graphite p-6 text-sm text-canvas shadow-panel">
      <p className="text-xs uppercase tracking-[0.22em] text-canvas/55">Generated Python Preview</p>
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap font-mono text-sm leading-7">{code}</pre>
    </div>
  );
}
