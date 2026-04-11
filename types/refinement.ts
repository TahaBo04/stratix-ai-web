export type OptimizationVariable = {
  key: string;
  label: string;
  current_value: number;
  min_value: number;
  max_value: number;
  step: number;
};

export type ComparisonMetric = {
  key: string;
  label: string;
  baseline_value: number;
  candidate_value: number;
  delta: number;
};

export type RefineStrategyResponse = {
  service_tier: "pro";
  triggered_by_win_rate: boolean;
  recommendation: string;
  plan: {
    objective: string;
    algorithm: "ga_cuckoo_hybrid";
    seed: number;
    max_evaluations: number;
    source: "openai" | "heuristic";
    constraints: string[];
    variables: OptimizationVariable[];
    objective_weights: {
      net_profit: number;
      win_rate: number;
      drawdown: number;
      sharpe: number;
      overfitting_penalty: number;
    };
  };
  optimized_run: {
    id: string;
    status: string;
  };
  optimized_strategy: {
    id: string;
    name: string;
  };
  comparison: {
    metrics: ComparisonMetric[];
    baseline_summary: Record<string, unknown>;
    candidate_summary: Record<string, unknown>;
  };
};
