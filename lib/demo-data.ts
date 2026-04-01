import type { StrategySpec } from "@/types/strategy";

export const demoPrompt = "Buy when RSI < 30 and sell when RSI > 70 on BTCUSDT 1H with 1:2 risk reward";

export const demoSpec: StrategySpec = {
  status: "valid",
  name: "RSI Mean Reversion BTCUSDT 1H",
  asset: {
    asset_class: "crypto",
    symbol: "BTCUSDT",
    market: "binance"
  },
  timeframe: "1h",
  date_range: {
    start: "2024-01-01",
    end: "2024-12-31"
  },
  direction: "long",
  indicators: [
    { id: "rsi_14", type: "RSI", source: "close", length: 14 }
  ],
  entry_rule: {
    operator: "lt",
    left: { indicator_ref: "rsi_14" },
    right: { value: 30 }
  },
  exit_rule: {
    operator: "gt",
    left: { indicator_ref: "rsi_14" },
    right: { value: 70 }
  },
  risk: {
    stop_loss_type: "percent",
    stop_loss_value: 2,
    risk_reward_ratio: 2,
    take_profit_type: "derived_from_rr"
  },
  execution: {
    entry_timing: "next_bar_open",
    one_position_at_a_time: true,
    sizing_mode: "full_notional"
  },
  costs: {
    fees_bps: 10,
    slippage_bps: 5
  },
  missing_fields: [],
  assumptions: [
    "One position at a time.",
    "Entry executes on the next candle open."
  ],
  explanation: "This strategy buys oversold RSI readings and exits into strength."
};

export const heroMetrics = [
  { label: "Prompt to backtest", value: "< 60s" },
  { label: "Seeded assets", value: "8" },
  { label: "Supported indicators", value: "6" }
];

export const dashboardMetrics = [
  { label: "Win Rate", value: "58.2%" },
  { label: "Total PnL", value: "$2,431" },
  { label: "Max Drawdown", value: "9.4%" },
  { label: "Trades", value: "43" }
];

export const recentStrategies = [
  { id: "st_001", name: "RSI Mean Reversion BTCUSDT 1H", status: "Ready", symbol: "BTCUSDT", timeframe: "1h" },
  { id: "st_002", name: "EMA 20/50 Trend EURUSD 4H", status: "Needs Review", symbol: "EURUSD", timeframe: "4h" },
  { id: "st_003", name: "Bollinger Fade XAUUSD 1H", status: "Ready", symbol: "XAUUSD", timeframe: "1h" }
];

export const historyRows = [
  { strategy: "RSI Mean Reversion BTCUSDT 1H", runId: "run_001", status: "completed", pnl: "+$2,431", drawdown: "9.4%", createdAt: "2026-04-01 11:24 UTC" },
  { strategy: "EMA 20/50 Trend EURUSD 4H", runId: "run_002", status: "completed", pnl: "+$918", drawdown: "5.8%", createdAt: "2026-03-31 19:02 UTC" },
  { strategy: "RSI Mean Reversion SOLUSDT 15M", runId: "run_003", status: "queued", pnl: "Pending", drawdown: "-", createdAt: "2026-03-31 17:43 UTC" }
];

export const tradeRows = [
  { side: "long", entry: "2024-01-04 08:00", entryPrice: "41,282", exit: "2024-01-05 03:00", exitPrice: "42,107", pnl: "+$194", reason: "take_profit" },
  { side: "long", entry: "2024-01-12 12:00", entryPrice: "39,991", exit: "2024-01-13 01:00", exitPrice: "39,210", pnl: "-$132", reason: "stop_loss" },
  { side: "long", entry: "2024-01-18 19:00", entryPrice: "41,570", exit: "2024-01-20 14:00", exitPrice: "42,870", pnl: "+$277", reason: "signal" }
];

export const examplePrompts = [
  "Buy BTCUSDT when RSI < 30 and sell when RSI > 70 on 1H with 1:2 risk reward",
  "Go long EURUSD when EMA 20 crosses above EMA 50 on 4H, stop loss 1.5%, take profit 3%",
  "Buy XAUUSD when price crosses below Bollinger lower band and exit at middle band on 1H"
];

export const codePreview = `"""Generated from a validated STRATIX AI StrategySpec."""
class GeneratedStrategy:
    name = "RSI Mean Reversion BTCUSDT 1H"

    def entry_signal(self):
        return self.rsi_14 < 30

    def exit_signal(self):
        return self.rsi_14 > 70
`;
