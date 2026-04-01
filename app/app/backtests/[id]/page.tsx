import { LiveBacktestResult } from "@/features/backtests/live-backtest-result";

export default function BacktestPage({ params }: { params: { id: string } }) {
  return <LiveBacktestResult runId={params.id} />;
}
