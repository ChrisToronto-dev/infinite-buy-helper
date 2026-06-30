# Infinite Buy Helper — Codex Development Spec

## 0. Project Summary

Build a Next.js App Router web app called **Infinite Buy Helper**.

The app is a manual order calculator for a simplified version of the Laoer Infinite Buying Method V4 strategy.

This app does **not** connect to a brokerage.
This app does **not** place trades automatically.
This app is only a calculation and record-keeping assistant.

The app should help the user answer this question every trading day:

> “Today, what orders should I place manually?”

The initial MVP is intentionally narrow:

- Symbol: `TQQQ`
- Split count: `40`
- Total capital: `$8,000`
- Initial one-buy amount: `$200`
- Preferred single order size: `$100`
- Maximum daily buy amount: about `$200`
- Manual input only
- LocalStorage persistence only
- Mobile-friendly UI

---

## 1. Core Concept

The app must track two different progress values:

### 1.1 Calendar Day Index

This is the simple day count from the start of the current cycle.

Example:

```txt
Cycle start date: 2026-06-29
Today: 2026-07-03
Calendar day index: Day 5
```

This value is used for display and history only.

### 1.2 T Value

This is the actual strategy progress value.

The T value is used for all calculations.

The T value changes based on actual filled orders, not just by the passing of time.

Example:

```txt
Day 1: both buy orders filled -> T + 1
Day 2: only one buy order filled -> T + 0.5
Day 3: no buy order filled -> T unchanged
Day 4: quarter sell filled -> T = T * 0.75
```

Therefore, the app must always display both:

```txt
Day 5
Current T value: 2.5 / 40
```

Important:

> Daily order calculations must use `tValue`, not `calendarDayIndex`.

---

## 2. Default Strategy Settings

Create a default strategy config with the following values:

```ts
const defaultStrategyConfig = {
  symbol: "TQQQ",
  splitCount: 40,
  totalCapital: 8000,
  preferredSingleOrderAmount: 100,
  maxDailyBuyAmount: 200,
  targetProfitRate: 0.15,
  allowFractionalShares: false,
  reverseModeEnabled: false,
};
```

The MVP should focus only on TQQQ 40-split.

Do not implement SOXL in the first version.
Do not implement 20-split or 30-split in the first version.
The types may allow future expansion, but the UI should keep the MVP simple.

---

## 3. Core Formulas

### 3.1 One-Buy Amount

```ts
oneBuyAmount = cashBalance / (splitCount - tValue)
```

Example:

```txt
cashBalance = 8000
splitCount = 40
tValue = 0

oneBuyAmount = 8000 / (40 - 0)
oneBuyAmount = 200
```

### 3.2 Star Percent

For MVP, only support TQQQ 40-split:

```ts
starPercent = 15 - 0.75 * tValue
```

This is a percentage number.

Example:

```txt
tValue = 10
starPercent = 15 - 0.75 * 10
starPercent = 7.5
```

### 3.3 Star Price

```ts
starPrice = averagePrice * (1 + starPercent / 100)
```

Example:

```txt
averagePrice = 70
starPercent = 7.5

starPrice = 70 * 1.075
starPrice = 75.25
```

### 3.4 Target Sell Price

For TQQQ MVP:

```ts
targetSellPrice = averagePrice * 1.15
```

### 3.5 Order Quantity

If fractional shares are disabled:

```ts
quantity = Math.floor(targetAmount / limitPrice)
estimatedAmount = quantity * limitPrice
unusedAmount = targetAmount - estimatedAmount
```

If fractional shares are enabled:

```ts
quantity = targetAmount / limitPrice
estimatedAmount = targetAmount
unusedAmount = 0
```

For MVP, default to `allowFractionalShares = false`.

---

## 4. Normal Mode Logic

### 4.1 First Half

Condition:

```ts
tValue < splitCount / 2
```

For 40-split:

```ts
tValue < 20
```

Buy orders:

```txt
Order 1:
- Side: BUY
- Type: LOC
- Label: STAR_BUY
- Limit price: starPrice
- Target amount: oneBuyAmount / 2

Order 2:
- Side: BUY
- Type: LOC
- Label: AVG_BUY
- Limit price: averagePrice
- Target amount: oneBuyAmount / 2
```

Example with $8,000 initial cash:

```txt
oneBuyAmount = $200
STAR_BUY target amount = $100
AVG_BUY target amount = $100
```

### 4.2 Second Half

Condition:

```ts
tValue >= splitCount / 2 && tValue <= splitCount - 1
```

For 40-split:

```ts
20 <= tValue <= 39
```

Buy orders:

```txt
Order 1:
- Side: BUY
- Type: LOC
- Label: STAR_BUY
- Limit price: starPrice
- Target amount: oneBuyAmount
```

In the second half, there is no average-price buy order.

### 4.3 Sell Orders

If shares are greater than 0, create two sell orders:

```txt
Order 1:
- Side: SELL
- Type: LOC
- Label: QUARTER_SELL
- Limit price: starPrice
- Quantity: floor(shares / 4)

Order 2:
- Side: SELL
- Type: LIMIT
- Label: TARGET_SELL
- Limit price: targetSellPrice
- Quantity: shares - quarterSellQuantity
```

If `floor(shares / 4)` is 0, do not create the quarter sell order.

If the remaining target sell quantity is 0, do not create the target sell order.

---

## 5. Reverse Mode Warning

For MVP, do not fully implement reverse mode.

If `tValue > 39`, show a strong warning:

```txt
Reverse mode may be required.
This MVP does not fully calculate reverse mode yet.
Please review the strategy manually before placing orders.
```

The dashboard should visually show:

```txt
Mode: Reverse warning
```

Do not generate normal buy orders when `tValue > 39`.

---

## 6. Position State

The app must track the current cycle position.

```ts
export type PositionState = {
  cashBalance: number;
  shares: number;
  averagePrice: number;
  tValue: number;
  mode: "NORMAL" | "REVERSE_WARNING";
  cycleId: string;
  cycleStartDate: string;
  calendarDayIndex: number;
  updatedAt: string;
};
```

Default initial state:

```ts
const defaultPositionState = {
  cashBalance: 8000,
  shares: 0,
  averagePrice: 0,
  tValue: 0,
  mode: "NORMAL",
  cycleId: "cycle-1",
  cycleStartDate: today,
  calendarDayIndex: 1,
  updatedAt: today,
};
```

Important:
- If shares are 0, average price may be 0.
- If average price is 0, star price cannot be calculated normally.
- For the very first buy, the user must manually enter a starting reference price or previous close.

---

## 7. First Buy Handling

When `shares === 0` and `averagePrice === 0`, the app should show a first-buy setup screen.

Ask the user to enter:

```txt
Reference price
```

Then show a suggested first buy order:

```txt
LOC Buy at referencePrice * 1.10
Target amount: oneBuyAmount
```

For MVP, keep it simple.

After the user records the first filled buy, the app can calculate the average price from the trade log.

---

## 8. Daily Order Generation

Create a function:

```ts
generateDailyOrders(config: StrategyConfig, position: PositionState): DailyOrder[]
```

Rules:

1. If `position.tValue > 39`, return no normal orders and show reverse warning.
2. If this is the first-buy state, return a first-buy order after user provides reference price.
3. Otherwise:
   - Calculate `oneBuyAmount`.
   - Calculate `starPercent`.
   - Calculate `starPrice`.
   - Calculate `targetSellPrice`.
   - Generate buy orders based on first-half or second-half logic.
   - Generate sell orders if shares > 0.
4. Calculate order quantity, estimated amount, and unused amount.
5. Round display values to 2 decimals.
6. Do not mutate state inside this function.

---

## 9. T Value Update Rules

Create a function:

```ts
updateTValueAfterDailyResult(previousTValue: number, dailyResult: DailyResult): number
```

MVP rules:

### 9.1 Buy Fills

In first half:

```txt
Both STAR_BUY and AVG_BUY filled -> T + 1
Only one of them filled -> T + 0.5
Neither filled -> T unchanged
```

In second half:

```txt
STAR_BUY filled -> T + 1
STAR_BUY not filled -> T unchanged
```

### 9.2 Quarter Sell

If `QUARTER_SELL` is filled:

```ts
tValue = tValue * 0.75
```

### 9.3 Multiple Events on Same Day

For MVP, apply updates in this order:

1. Apply buy-fill T increase.
2. Apply quarter-sell T reduction.

Example:

```txt
Starting T = 10
Both buy orders filled -> T = 11
Quarter sell filled -> T = 11 * 0.75 = 8.25
```

Store the final value.

Add a note in the UI:

```txt
T value update is based on MVP simplified rules. Please review unusual mixed-fill cases manually.
```

---

## 10. Position Update Rules

Create a function:

```ts
updatePositionAfterExecutions(
  previousPosition: PositionState,
  executions: TradeExecution[]
): PositionState
```

### 10.1 Buy Execution

For each buy:

```ts
newShares = oldShares + filledQuantity
newAveragePrice =
  ((oldShares * oldAveragePrice) + (filledQuantity * filledPrice)) / newShares
newCashBalance = oldCashBalance - totalAmount - fee
```

### 10.2 Sell Execution

For each sell:

```ts
newShares = oldShares - filledQuantity
newCashBalance = oldCashBalance + totalAmount - fee
```

Average price:
- If remaining shares > 0, keep the same average price.
- If remaining shares === 0, set average price to 0 and mark cycle as completed.

### 10.3 Cycle Completion

If shares become 0 after sell executions:

Show:

```txt
Cycle completed.
Start a new cycle?
```

If the user starts a new cycle:
- Increment cycle number.
- Set tValue to 0.
- Set shares to 0.
- Set averagePrice to 0.
- Set cashBalance to the current cash balance or allow user to reset to a new total capital.
- Set calendarDayIndex to 1.
- Set cycleStartDate to today.

---

## 11. Data Types

Create these TypeScript types.

```ts
export type SymbolCode = "TQQQ";

export type OrderSide = "BUY" | "SELL";

export type OrderType = "LOC" | "LIMIT" | "MOC";

export type StrategyMode = "NORMAL" | "REVERSE_WARNING";

export type OrderLabel =
  | "FIRST_BUY"
  | "STAR_BUY"
  | "AVG_BUY"
  | "QUARTER_SELL"
  | "TARGET_SELL";

export type StrategyConfig = {
  symbol: SymbolCode;
  splitCount: 40;
  totalCapital: number;
  preferredSingleOrderAmount: number;
  maxDailyBuyAmount: number;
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
```

---

## 12. Required Pages

Use Next.js App Router.

### 12.1 `/`

Dashboard page.

Show:
- Strategy summary
- Current cycle number
- Cycle start date
- Calendar day index
- Current T value
- Current mode
- Cash balance
- Shares
- Average price
- One-buy amount
- Star percent
- Star price
- Target sell price
- Today’s order summary
- Disclaimer

### 12.2 `/orders`

Daily orders page.

Show:
- Today’s generated orders as large cards
- Buy orders section
- Sell orders section
- Quantity
- Limit price
- Target amount
- Estimated amount
- Unused amount
- Button: “Record today’s result”

### 12.3 `/trades`

Trade log page.

Show:
- Manual execution entry form
- Trade history table
- Edit/delete trade entries
- Recalculate position button

### 12.4 `/settings`

Settings page.

Show:
- Total capital
- Cash balance
- Shares
- Average price
- T value
- Cycle start date
- Allow fractional shares toggle
- Reset current cycle button
- Reset all data button

---

## 13. UI Requirements

Use Tailwind CSS.

Design principles:
- Mobile-first
- Large readable numbers
- Clear order cards
- Avoid clutter
- Use plain English labels
- Add helper text for every important calculation

Recommended dashboard cards:

```txt
Current T Value
Day Count
Cash Balance
Shares
Average Price
Today’s One-Buy Amount
Star Price
Target Sell Price
```

Example daily order card:

```txt
LOC BUY — STAR_BUY
Price: $75.25 or lower
Target amount: $100.00
Quantity: 1 share
Estimated amount: $75.25
Unused amount: $24.75
```

Show a fixed disclaimer at the bottom:

```txt
This app is for calculation and record-keeping only. It is not financial advice and does not place trades.
```

---

## 14. LocalStorage Persistence

Create a storage layer under:

```txt
lib/storage/localStorage.ts
```

Store these keys:

```txt
ibh_strategy_config
ibh_position_state
ibh_daily_orders
ibh_trade_executions
```

The app must:
- Load saved data on startup.
- Use default data if nothing is saved.
- Save changes after settings updates.
- Save trade executions.
- Save recalculated position state.

---

## 15. Suggested Folder Structure

```txt
app/
  layout.tsx
  page.tsx
  orders/
    page.tsx
  trades/
    page.tsx
  settings/
    page.tsx

components/
  AppShell.tsx
  DashboardSummary.tsx
  DailyOrderCard.tsx
  DailyOrdersList.tsx
  OrderStatusBadge.tsx
  PositionForm.tsx
  SettingsForm.tsx
  TradeExecutionForm.tsx
  TradeHistoryTable.tsx
  WarningCard.tsx

lib/
  strategy/
    calculateOneBuyAmount.ts
    calculateStarPercent.ts
    calculateStarPrice.ts
    calculateTargetSellPrice.ts
    calculateOrderQuantity.ts
    generateDailyOrders.ts
    updateTValueAfterDailyResult.ts
    updatePositionAfterExecutions.ts
  storage/
    localStorage.ts
  utils/
    date.ts
    format.ts
    money.ts
    number.ts

types/
  strategy.ts
```

---

## 16. Utility Functions

Implement these functions with unit-testable pure logic.

```ts
calculateOneBuyAmount(cashBalance: number, splitCount: number, tValue: number): number

calculateStarPercent(tValue: number): number

calculateStarPrice(averagePrice: number, starPercent: number): number

calculateTargetSellPrice(averagePrice: number, targetProfitRate: number): number

calculateOrderQuantity(
  targetAmount: number,
  limitPrice: number,
  allowFractionalShares: boolean
): {
  quantity: number;
  estimatedAmount: number;
  unusedAmount: number;
}

generateDailyOrders(
  config: StrategyConfig,
  position: PositionState,
  referencePrice?: number
): DailyOrder[]

updateTValueAfterDailyResult(
  previousTValue: number,
  dailyResult: DailyResult,
  isSecondHalf: boolean
): number

updatePositionAfterExecutions(
  previousPosition: PositionState,
  executions: TradeExecution[]
): PositionState
```

---

## 17. Validation Rules

Use simple validation.

Required numeric fields must be:
- finite numbers
- not NaN
- not negative, unless explicitly allowed
- cash balance >= 0
- shares >= 0
- average price >= 0
- tValue >= 0

Prevent division by zero:

```ts
if (splitCount - tValue <= 0) {
  return reverse warning state;
}
```

For order quantity:

```ts
if (targetAmount <= 0 || limitPrice <= 0) {
  quantity = 0;
  estimatedAmount = 0;
  unusedAmount = targetAmount;
}
```

---

## 18. Example Test Cases

### Test 1 — Initial One-Buy Amount

Input:

```txt
cashBalance = 8000
splitCount = 40
tValue = 0
```

Expected:

```txt
oneBuyAmount = 200
```

### Test 2 — First Half Buy Orders

Input:

```txt
cashBalance = 8000
shares = 10
averagePrice = 70
tValue = 10
```

Expected:

```txt
oneBuyAmount = 8000 / 30 = 266.67
starPercent = 15 - 7.5 = 7.5
starPrice = 75.25

Buy orders:
- STAR_BUY: target amount 133.33 at 75.25
- AVG_BUY: target amount 133.33 at 70
```

### Test 3 — Second Half Buy Orders

Input:

```txt
cashBalance = 4000
shares = 30
averagePrice = 70
tValue = 25
```

Expected:

```txt
oneBuyAmount = 4000 / 15 = 266.67
starPercent = 15 - 18.75 = -3.75
starPrice = 67.38

Buy orders:
- STAR_BUY: target amount 266.67 at 67.38
- No AVG_BUY
```

### Test 4 — Quantity Without Fractional Shares

Input:

```txt
targetAmount = 100
limitPrice = 72.30
allowFractionalShares = false
```

Expected:

```txt
quantity = 1
estimatedAmount = 72.30
unusedAmount = 27.70
```

### Test 5 — Quarter Sell T Update

Input:

```txt
previousTValue = 10
both buy orders filled = true
quarter sell filled = true
```

Expected:

```txt
after buys: 11
after quarter sell: 8.25
final tValue = 8.25
```

### Test 6 — Reverse Warning

Input:

```txt
tValue = 40
```

Expected:

```txt
No normal orders generated.
Show reverse mode warning.
```

---

## 19. MVP Acceptance Criteria

The app is complete when:

1. User can open the app and see default $8,000 TQQQ 40-split strategy.
2. User can see both Day Count and Current T Value.
3. User can manually edit cash, shares, average price, and T value.
4. User can generate today’s suggested buy and sell orders.
5. User can see order quantity, estimated amount, and unused amount.
6. User can record actual filled trades.
7. App updates cash balance, shares, average price, and T value.
8. Data remains after refresh through LocalStorage.
9. App warns when reverse mode may be required.
10. App clearly states that it is not financial advice and not an auto-trading app.

---

## 20. Implementation Instructions for Codex

Please implement this project in small steps.

Recommended order:

1. Create Next.js App Router + TypeScript + Tailwind project.
2. Add the TypeScript types.
3. Add pure calculation functions under `lib/strategy`.
4. Add LocalStorage helper.
5. Build dashboard page.
6. Build daily orders page.
7. Build settings page.
8. Build trade log page.
9. Add basic validation.
10. Add example test cases or simple unit tests for calculation functions.
11. Polish mobile UI.

Keep the MVP simple.
Do not add brokerage integration.
Do not add authentication.
Do not add real-time market data.
Do not add advanced reverse mode calculation yet.
Do not over-engineer the project.

The most important goal is:

> Every trading day, the user can open the app and immediately see the manual orders they need to place.
