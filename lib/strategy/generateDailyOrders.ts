import type { DailyOrder, OrderLabel, OrderSide, OrderType, PositionState, StrategyConfig } from "@/types/strategy";
import { todayIso } from "@/lib/utils/date";
import { roundTo } from "@/lib/utils/number";
import { calculateOneBuyAmount } from "./calculateOneBuyAmount";
import { calculateOrderQuantity } from "./calculateOrderQuantity";
import { calculateStarPercent } from "./calculateStarPercent";
import { calculateStarPrice } from "./calculateStarPrice";
import { calculateTargetSellPrice } from "./calculateTargetSellPrice";
import { calculateReverseBuyAmount, calculateReverseSellQuantity, calculateReverseStarPrice } from "./reverseMode";

type BuildOrderInput = {
  date: string;
  config: StrategyConfig;
  position: PositionState;
  side: OrderSide;
  orderType: OrderType;
  label: OrderLabel;
  limitPrice: number | null;
  targetAmount: number | null;
  quantity?: number;
};

function buildOrder(input: BuildOrderInput): DailyOrder {
  const quantityValues =
    input.side === "BUY" && input.targetAmount !== null && input.limitPrice !== null
      ? calculateOrderQuantity(
          input.targetAmount,
          input.limitPrice,
          input.config.allowFractionalShares,
        )
      : {
          quantity: input.quantity ?? 0,
          estimatedAmount: roundTo((input.quantity ?? 0) * (input.limitPrice ?? 0)),
          unusedAmount: 0,
        };

  return {
    id: `${input.date}-${input.label.toLowerCase()}`,
    date: input.date,
    cycleId: input.position.cycleId,
    symbol: input.config.symbol,
    side: input.side,
    orderType: input.orderType,
    label: input.label,
    limitPrice: input.limitPrice === null ? null : roundTo(input.limitPrice),
    targetAmount: input.targetAmount === null ? null : roundTo(input.targetAmount),
    quantity: quantityValues.quantity,
    estimatedAmount: roundTo(quantityValues.estimatedAmount),
    unusedAmount: roundTo(quantityValues.unusedAmount),
    status: "PLANNED",
  };
}

export function generateDailyOrders(
  config: StrategyConfig,
  position: PositionState,
  referencePrice?: number,
): DailyOrder[] {
  const date = todayIso();

  if (position.mode === "REVERSE" || position.tValue > 39) {
    const reverseStarPrice = calculateReverseStarPrice(position.recentClosingPrices);
    const sellQuantity = calculateReverseSellQuantity(position.shares);
    const orders: DailyOrder[] = [];

    if (sellQuantity > 0 && (position.reverseDayIndex <= 1 || reverseStarPrice > 0)) {
      orders.push(buildOrder({
        date, config, position, side: "SELL",
        orderType: position.reverseDayIndex <= 1 ? "MOC" : "LOC",
        label: "REVERSE_SELL",
        limitPrice: position.reverseDayIndex <= 1 ? null : reverseStarPrice || null,
        targetAmount: null,
        quantity: sellQuantity,
      }));
    }

    if (position.reverseDayIndex > 1 && reverseStarPrice > 0 && position.cashBalance > 0) {
      orders.push(buildOrder({
        date, config, position, side: "BUY", orderType: "LOC",
        label: "REVERSE_BUY", limitPrice: reverseStarPrice,
        targetAmount: calculateReverseBuyAmount(position.cashBalance),
      }));
    }

    return orders;
  }

  const rawOneBuyAmount = config.splitCount - position.tValue > 0
    ? position.cashBalance / (config.splitCount - position.tValue)
    : 0;
  const oneBuyAmount = calculateOneBuyAmount(
    position.cashBalance,
    config.splitCount,
    position.tValue,
  );

  if (position.shares === 0 && position.averagePrice === 0) {
    if (!referencePrice || referencePrice <= 0) return [];
    return [
      buildOrder({
        date,
        config,
        position,
        side: "BUY",
        orderType: "LOC",
        label: "FIRST_BUY",
        limitPrice: referencePrice * 1.1,
        targetAmount: oneBuyAmount,
      }),
    ];
  }

  const starPercent = calculateStarPercent(position.tValue);
  const starPrice = calculateStarPrice(position.averagePrice, starPercent);
  const targetSellPrice = calculateTargetSellPrice(
    position.averagePrice,
    config.targetProfitRate,
  );
  const orders: DailyOrder[] = [];

  if (position.tValue < config.splitCount / 2) {
    orders.push(
      buildOrder({
        date,
        config,
        position,
        side: "BUY",
        orderType: "LOC",
        label: "STAR_BUY",
        limitPrice: Math.max(0, starPrice - 0.01),
        targetAmount: rawOneBuyAmount / 2,
      }),
      buildOrder({
        date,
        config,
        position,
        side: "BUY",
        orderType: "LOC",
        label: "AVG_BUY",
        limitPrice: position.averagePrice,
        targetAmount: rawOneBuyAmount / 2,
      }),
    );
  } else if (position.tValue <= config.splitCount - 1) {
    orders.push(
      buildOrder({
        date,
        config,
        position,
        side: "BUY",
        orderType: "LOC",
        label: "STAR_BUY",
        limitPrice: Math.max(0, starPrice - 0.01),
        targetAmount: oneBuyAmount,
      }),
    );
  }

  if (position.shares > 0) {
    const quarterSellQuantity = roundTo(position.shares / 4, 4);
    const targetSellQuantity = roundTo(position.shares - quarterSellQuantity, 4);

    if (quarterSellQuantity > 0) {
      orders.push(
        buildOrder({
          date,
          config,
          position,
          side: "SELL",
          orderType: "LOC",
          label: "QUARTER_SELL",
          limitPrice: starPrice,
          targetAmount: null,
          quantity: quarterSellQuantity,
        }),
      );
    }

    if (targetSellQuantity > 0) {
      orders.push(
        buildOrder({
          date,
          config,
          position,
          side: "SELL",
          orderType: "LIMIT",
          label: "TARGET_SELL",
          limitPrice: targetSellPrice,
          targetAmount: null,
          quantity: targetSellQuantity,
        }),
      );
    }
  }

  return orders;
}
