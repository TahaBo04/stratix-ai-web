import { examplePrompts } from "@/lib/demo-data";

export default function TemplatesPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {examplePrompts.map((prompt) => (
        <article key={prompt} className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.2em] text-graphite/45">Prompt template</p>
          <p className="mt-4 text-base leading-8 text-graphite/75">{prompt}</p>
        </article>
      ))}
    </div>
  );
}
