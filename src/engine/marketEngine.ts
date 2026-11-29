import { GameMarket } from '../types/game';

// Price per unit based on current supply remaining in the market
// If market has 0 supply, coal costs £8, iron costs £6
export const COAL_PRICE_TRACK = [8, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1];
export const IRON_PRICE_TRACK = [6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1];

export const getCoalPrice = (currentSupply: number): number => {
  if (currentSupply <= 0) return 8;
  const index = Math.max(0, Math.min(COAL_PRICE_TRACK.length - 1, currentSupply - 1));
  return COAL_PRICE_TRACK[index];
};

export const getIronPrice = (currentSupply: number): number => {
  if (currentSupply <= 0) return 6;
  const index = Math.max(0, Math.min(IRON_PRICE_TRACK.length - 1, currentSupply - 1));
  return IRON_PRICE_TRACK[index];
};

/**
 * Buy N units of coal from market, returning total cost and new market state
 */
export const buyCoalFromMarket = (market: GameMarket, count: number): { cost: number; newMarket: GameMarket } => {
  let cost = 0;
  let supply = market.coal;
  for (let i = 0; i < count; i++) {
    cost += getCoalPrice(supply);
    supply = Math.max(0, supply - 1);
  }
  return { cost, newMarket: { ...market, coal: supply } };
};

/**
 * Buy N units of iron from market, returning total cost and new market state
 */
export const buyIronFromMarket = (market: GameMarket, count: number): { cost: number; newMarket: GameMarket } => {
  let cost = 0;
  let supply = market.iron;
  for (let i = 0; i < count; i++) {
    cost += getIronPrice(supply);
    supply = Math.max(0, supply - 1);
  }
  return { cost, newMarket: { ...market, iron: supply } };
};

/**
 * Sell coal to market (when building a Coal Mine connected to market/merchant)
 */
export const sellCoalToMarket = (market: GameMarket, count: number): { profit: number; remainingResources: number; newMarket: GameMarket } => {
  let profit = 0;
  let supply = market.coal;
  let remaining = count;

  while (remaining > 0 && supply < COAL_PRICE_TRACK.length) {
    // Current price when filling slot:
    const price = COAL_PRICE_TRACK[supply];
    profit += price;
    supply++;
    remaining--;
  }

  return { profit, remainingResources: remaining, newMarket: { ...market, coal: supply } };
};

/**
 * Sell iron to market (when building an Iron Works)
 */
export const sellIronToMarket = (market: GameMarket, count: number): { profit: number; remainingResources: number; newMarket: GameMarket } => {
  let profit = 0;
  let supply = market.iron;
  let remaining = count;

  while (remaining > 0 && supply < IRON_PRICE_TRACK.length) {
    const price = IRON_PRICE_TRACK[supply];
    profit += price;
    supply++;
    remaining--;
  }

  return { profit, remainingResources: remaining, newMarket: { ...market, iron: supply } };
};
