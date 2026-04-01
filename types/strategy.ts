export type StrategyRisk = {
  stop_loss_type: string;
  stop_loss_value: number;
  risk_reward_ratio: number;
  take_profit_type: string;
  take_profit_value?: number | null;
};

export type StrategyExecution = {
  entry_timing: string;
  one_position_at_a_time: boolean;
  sizing_mode: string;
};

export type StrategyCosts = {
  fees_bps: number;
  slippage_bps: number;
};

export type StrategySpec = {
  status: "valid" | "needs_clarification" | "invalid";
  name: string;
  asset: {
    asset_class: string;
    symbol: string;
    market: string;
  };
  timeframe: string;
  date_range: {
    start: string;
    end: string;
  };
  direction: "long" | "short";
  indicators: Array<Record<string, unknown>>;
  entry_rule?: Record<string, unknown> | null;
  exit_rule?: Record<string, unknown> | null;
  risk: StrategyRisk;
  execution: StrategyExecution;
  costs: StrategyCosts;
  missing_fields: string[];
  assumptions: string[];
  explanation?: string | null;
};
