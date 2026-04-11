import { Suspense } from "react";

import { LiveRunCompare } from "@/features/backtests/live-run-compare";

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="rounded-[1.75rem] border border-graphite/10 bg-white p-6 shadow-panel text-sm text-graphite/65">Loading comparison workspace...</div>}>
      <LiveRunCompare />
    </Suspense>
  );
}
