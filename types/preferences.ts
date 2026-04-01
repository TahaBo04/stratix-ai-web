export type PriceChartType = "candles" | "line";

export type UserPreferences = {
  user_id: string;
  price_chart_type: PriceChartType;
  created_at: string;
  updated_at: string;
};
