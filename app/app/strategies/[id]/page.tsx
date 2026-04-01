import { CodePreview } from "@/components/code-preview";
import { StrategySpecCard } from "@/components/strategy-spec-card";
import { codePreview, demoSpec } from "@/lib/demo-data";

export default function StrategyDetailPage() {
  return (
    <div className="space-y-6">
      <StrategySpecCard spec={demoSpec} />
      <CodePreview code={codePreview} />
    </div>
  );
}
