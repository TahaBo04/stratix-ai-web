import Link from "next/link";

export function BrandLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.28em] text-graphite">
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite/15 bg-graphite text-canvas shadow-panel">
        SA
      </span>
      STRATIX AI
    </Link>
  );
}
