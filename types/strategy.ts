export type SymbolCode = "TQQQ";

export type OrderSide = "BUY" | "SELL";

export type OrderType = "LOC" | "LIMIT" | "MOC";

export type StrategyMode = "NORMAL" | "REVERSE";

export type OrderLabel =
  | "FIRST_BUY"
  | "STAR_BUY"
  | "AVG_BUY"
  | "QUARTER_SELL"
  | "TARGET_SELL"
  | "REVERSE_BUY"
  | "REVERSE_SELL";

export type StrategyConfig = {
  symbol: SymbolCode;
  splitCount: 40;
  totalCapital: number;
  targetProfitRate: number;
  allowFractionalShares: boolean;
  reverseModeEnabled: boolean;
};

export type PositionState = {
  cashBalance: number;
  shares: number;
  averagePrice: number;
  tValue: number;
  mode: StrategyMode;
  cycleId: string;
  cycleStartDate: string;
  calendarDayIndex: number;
  recentClosingPrices: number[];
  reverseDayIndex: number;
  updatedAt: string;
};

export type DailyOrder = {
  id: string;
  date: string;
  cycleId: string;
  symbol: SymbolCode;
  side: OrderSide;
  orderType: OrderType;
  label: OrderLabel;
  limitPrice: number | null;
  targetAmount: number | null;
  quantity: number;
  estimatedAmount: number;
  unusedAmount: number;
  status: "PLANNED" | "FILLED" | "PARTIAL" | "CANCELLED";
};

export type TradeExecution = {
  id: string;
  date: string;
  cycleId: string;
  orderId?: string;
  symbol: SymbolCode;
  side: OrderSide;
  orderType: OrderType;
  label: OrderLabel;
  filledPrice: number;
  filledQuantity: number;
  totalAmount: number;
  fee: number;
};

export type DailyResult = {
  date: string;
  cycleId: string;
  filledOrderLabels: OrderLabel[];
};
