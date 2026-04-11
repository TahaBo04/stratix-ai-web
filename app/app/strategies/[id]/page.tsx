import { LiveStrategyDetail } from "@/features/strategies/live-strategy-detail";

export default function StrategyDetailPage({ params }: { params: { id: string } }) {
  return <LiveStrategyDetail strategyId={params.id} />;
}
