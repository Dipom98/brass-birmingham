import {
  ActionType,
  Card,
  Era,
  GameLogEntry,
  GameMarket,
  GameState,
  IndustryTile,
  IndustryType,
  MapConnection,
  MapLocation,
  PlacedTile,
  PlayerId,
  PlayerState
} from '../types/game';
import { INITIAL_CONNECTIONS, INITIAL_LOCATIONS, generateDeck } from '../data/boardData';
import { createInitialPlayerMats } from '../data/industryTiles';
import {
  buyCoalFromMarket,
  buyIronFromMarket,
  sellCoalToMarket,
  sellIronToMarket
} from './marketEngine';

export const INITIAL_PLAYER_COLORS: Record<PlayerId, 'RED' | 'PURPLE' | 'YELLOW' | 'TEAL'> = {
  p1: 'RED',
  p2: 'PURPLE',
  p3: 'YELLOW',
  p4: 'TEAL'
};

export const createInitialGameState = (
  gameMode: 'HOTSEAT' | 'SOLO',
  playerCount: number = 2
): GameState => {
  const deck = generateDeck();
  const playerIds: PlayerId[] = (['p1', 'p2', 'p3', 'p4'] as PlayerId[]).slice(0, playerCount);

  const players: Record<PlayerId, PlayerState> = {} as Record<PlayerId, PlayerState>;

  playerIds.forEach((id, index) => {
    // Deal 8 cards to each player
    const hand = deck.splice(0, 8);
    players[id] = {
      id,
      name: index === 0 ? 'Player 1' : gameMode === 'SOLO' ? `Bot ${index}` : `Player ${index + 1}`,
      color: INITIAL_PLAYER_COLORS[id],
      isBot: gameMode === 'SOLO' && index > 0,
      money: 17, // Starting money in Brass
      spentThisRound: 0,
      incomeLevel: 0,
      victoryPoints: 0,
      hand,
      mats: createInitialPlayerMats()
    };
  });

  // Deep clone initial locations and connections
  const locations = JSON.parse(JSON.stringify(INITIAL_LOCATIONS)) as Record<string, MapLocation>;
  const connections = JSON.parse(JSON.stringify(INITIAL_CONNECTIONS)) as MapConnection[];

  const initialLog: GameLogEntry[] = [
    {
      id: `log_${Date.now()}_0`,
      timestamp: Date.now(),
      playerId: 'p1',
      message: `Game started in Canal Era (${gameMode === 'SOLO' ? 'Solo Mode vs Bot' : 'Pass-and-play Mode'}).`,
      type: 'ERA'
    }
  ];

  return {
    gameMode,
    era: 'CANAL',
    round: 1,
    turnOrder: [...playerIds],
    activePlayerIndex: 0,
    actionsRemaining: 1, // Round 1 Canal Era: 1 action per player
    players,
    locations,
    connections,
    market: {
      coal: 14,
      iron: 14
    },
    deck,
    discardPile: [],
    log: initialLog,
    phase: 'PLAYING'
  };
};

/**
 * Check if a location is part of player's network
 */
export const isLocationInPlayerNetwork = (
  state: GameState,
  playerId: PlayerId,
  locationId: string
): boolean => {
  // Check if player has any tile in this location
  const loc = state.locations[locationId];
  if (loc && loc.slots.some((s) => s.tile?.ownerId === playerId)) {
    return true;
  }

  // Check if player owns any adjacent link connected to this location
  return state.connections.some(
    (c) => c.ownerId === playerId && (c.from === locationId || c.to === locationId)
  );
};

/**
 * Check if player has ANY presence on the board
 */
export const playerHasPresenceOnBoard = (state: GameState, playerId: PlayerId): boolean => {
  const hasTile = Object.values(state.locations).some((loc) =>
    loc.slots.some((s) => s.tile?.ownerId === playerId)
  );
  if (hasTile) return true;
  return state.connections.some((c) => c.ownerId === playerId);
};

/**
 * Find available coal sources connected to a location
 */
export const findConnectedCoalSources = (
  state: GameState,
  locationId: string
): { tiles: { locationId: string; slotId: string }[]; hasMarketAccess: boolean } => {
  const visited = new Set<string>();
  const queue: string[] = [locationId];
  visited.add(locationId);

  const availableTiles: { locationId: string; slotId: string }[] = [];
  let hasMarketAccess = false;

  while (queue.length > 0) {
    const currentLocId = queue.shift()!;
    const loc = state.locations[currentLocId];

    // If this is a merchant connected to the network, we have coal market access
    if (loc?.isMerchant) {
      hasMarketAccess = true;
    }

    // Check for coal mines with resources
    loc?.slots.forEach((s) => {
      if (s.tile && s.tile.type === 'COAL_MINE' && s.tile.resources > 0 && !s.tile.flipped) {
        availableTiles.push({ locationId: currentLocId, slotId: s.id });
      }
    });

    // Traverse built connections (by ANY player)
    state.connections.forEach((c) => {
      if (c.ownerId) {
        if (c.from === currentLocId && !visited.has(c.to)) {
          visited.add(c.to);
          queue.push(c.to);
        } else if (c.to === currentLocId && !visited.has(c.from)) {
          visited.add(c.from);
          queue.push(c.from);
        }
      }
    });
  }

  return { tiles: availableTiles, hasMarketAccess };
};

/**
 * Find any iron works with iron on the entire board
 */
export const findAnyIronSourcesOnBoard = (
  state: GameState
): { locationId: string; slotId: string }[] => {
  const sources: { locationId: string; slotId: string }[] = [];
  Object.values(state.locations).forEach((loc) => {
    loc.slots.forEach((s) => {
      if (s.tile && s.tile.type === 'IRON_WORKS' && s.tile.resources > 0 && !s.tile.flipped) {
        sources.push({ locationId: loc.id, slotId: s.id });
      }
    });
  });
  return sources;
};

/**
 * Find available beer sources for selling or double rail
 */
export const findAvailableBeerSources = (
  state: GameState,
  playerId: PlayerId,
  locationId: string
): {
  ownBreweries: { locationId: string; slotId: string }[];
  connectedBreweries: { locationId: string; slotId: string }[];
  merchantBeerLocations: string[];
} => {
  const ownBreweries: { locationId: string; slotId: string }[] = [];
  const connectedBreweries: { locationId: string; slotId: string }[] = [];
  const merchantBeerLocations: string[] = [];

  // 1. Own breweries anywhere on board
  Object.values(state.locations).forEach((loc) => {
    loc.slots.forEach((s) => {
      if (s.tile?.ownerId === playerId && s.tile.type === 'BREWERY' && s.tile.resources > 0) {
        ownBreweries.push({ locationId: loc.id, slotId: s.id });
      }
    });
  });

  // 2. Connected breweries & merchant beer
  const visited = new Set<string>();
  const queue: string[] = [locationId];
  visited.add(locationId);

  while (queue.length > 0) {
    const currentLocId = queue.shift()!;
    const loc = state.locations[currentLocId];

    if (loc?.isMerchant && loc.hasMerchantBeer) {
      merchantBeerLocations.push(currentLocId);
    }

    loc?.slots.forEach((s) => {
      if (s.tile && s.tile.type === 'BREWERY' && s.tile.resources > 0) {
        if (s.tile.ownerId !== playerId) {
          connectedBreweries.push({ locationId: currentLocId, slotId: s.id });
        }
      }
    });

    state.connections.forEach((c) => {
      if (c.ownerId) {
        if (c.from === currentLocId && !visited.has(c.to)) {
          visited.add(c.to);
          queue.push(c.to);
        } else if (c.to === currentLocId && !visited.has(c.from)) {
          visited.add(c.from);
          queue.push(c.from);
        }
      }
    });
  }

  return { ownBreweries, connectedBreweries, merchantBeerLocations };
};

/**
 * Calculate money cost for needed coal (free from board if available, else from market)
 */
export const resolveCoalRequirement = (
  state: GameState,
  locationId: string,
  coalNeeded: number
): { canFulfill: boolean; moneyCost: number; tileSources: { locationId: string; slotId: string }[]; marketCount: number } => {
  if (coalNeeded <= 0) return { canFulfill: true, moneyCost: 0, tileSources: [], marketCount: 0 };

  const { tiles, hasMarketAccess } = findConnectedCoalSources(state, locationId);

  let remaining = coalNeeded;
  const tileSources: { locationId: string; slotId: string }[] = [];

  // Take free coal from board first
  for (const t of tiles) {
    const loc = state.locations[t.locationId];
    const slot = loc.slots.find((s) => s.id === t.slotId);
    if (slot?.tile && slot.tile.resources > 0) {
      const take = Math.min(remaining, slot.tile.resources);
      for (let i = 0; i < take; i++) {
        tileSources.push(t);
      }
      remaining -= take;
      if (remaining === 0) break;
    }
  }

  if (remaining === 0) {
    return { canFulfill: true, moneyCost: 0, tileSources, marketCount: 0 };
  }

  // Need market coal
  if (!hasMarketAccess) {
    return { canFulfill: false, moneyCost: 0, tileSources: [], marketCount: 0 };
  }

  const { cost } = buyCoalFromMarket(state.market, remaining);
  return { canFulfill: true, moneyCost: cost, tileSources, marketCount: remaining };
};

/**
 * Calculate iron cost for needed iron (free from board anywhere, else from market)
 */
export const resolveIronRequirement = (
  state: GameState,
  ironNeeded: number
): { canFulfill: boolean; moneyCost: number; tileSources: { locationId: string; slotId: string }[]; marketCount: number } => {
  if (ironNeeded <= 0) return { canFulfill: true, moneyCost: 0, tileSources: [], marketCount: 0 };

  const tiles = findAnyIronSourcesOnBoard(state);
  let remaining = ironNeeded;
  const tileSources: { locationId: string; slotId: string }[] = [];

  for (const t of tiles) {
    const loc = state.locations[t.locationId];
    const slot = loc.slots.find((s) => s.id === t.slotId);
    if (slot?.tile && slot.tile.resources > 0) {
      const take = Math.min(remaining, slot.tile.resources);
      for (let i = 0; i < take; i++) {
        tileSources.push(t);
      }
      remaining -= take;
      if (remaining === 0) break;
    }
  }

  if (remaining === 0) {
    return { canFulfill: true, moneyCost: 0, tileSources, marketCount: 0 };
  }

  // Buy remainder from iron market
  const { cost } = buyIronFromMarket(state.market, remaining);
  return { canFulfill: true, moneyCost: cost, tileSources, marketCount: remaining };
};

/**
 * Advance income level by steps
 */
export const advanceIncome = (currentIncome: number, bonus: number): number => {
  return Math.min(30, currentIncome + bonus);
};

/**
 * Reduce income level by steps (for loans)
 */
export const reduceIncome = (currentIncome: number, steps: number = 3): number => {
  return Math.max(-10, currentIncome - steps);
};

/**
 * EXECUTE ACTIONS
 */

/**
 * Action: BUILD
 */
export const executeBuildAction = (
  state: GameState,
  playerId: PlayerId,
  cardId: string,
  locationId: string,
  slotId: string,
  industryType: IndustryType
): { success: boolean; error?: string; newState?: GameState } => {
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return { success: false, error: 'Card not found in hand' };

  const loc = state.locations[locationId];
  if (!loc) return { success: false, error: 'Location not found' };

  const slot = loc.slots.find((s) => s.id === slotId);
  if (!slot || slot.tile) return { success: false, error: 'Slot already occupied or invalid' };
  if (!slot.allowedTypes.includes(industryType)) {
    return { success: false, error: `Industry ${industryType} not allowed in this slot` };
  }

  // Canal era constraint: only 1 tile per player per location!
  if (state.era === 'CANAL') {
    const alreadyHasTile = loc.slots.some((s) => s.tile?.ownerId === playerId);
    if (alreadyHasTile) {
      return { success: false, error: 'In Canal Era, you can only build 1 tile per location' };
    }
  }

  // Network constraint validation:
  const hasPresence = playerHasPresenceOnBoard(state, playerId);
  if (hasPresence) {
    if (card.type === 'INDUSTRY' || card.type === 'WILD_INDUSTRY') {
      const inNetwork = isLocationInPlayerNetwork(state, playerId, locationId);
      if (!inNetwork) {
        return { success: false, error: 'Industry card build must be inside your connected network' };
      }
    } else if (card.type === 'LOCATION') {
      if (card.targetLocationId !== locationId) {
        return { success: false, error: 'Location card does not match target location' };
      }
    }
  }

  // Get lowest level tile available on player mat
  const matTiles = player.mats[industryType];
  if (!matTiles || matTiles.length === 0) {
    return { success: false, error: `No remaining ${industryType} tiles on mat` };
  }
  const tileToBuild = matTiles[0];

  // Era restriction check
  if (state.era === 'CANAL' && tileToBuild.eraAllowed === 'RAIL_ONLY') {
    return { success: false, error: 'This tile level can only be built in Rail Era' };
  }
  if (state.era === 'RAIL' && tileToBuild.eraAllowed === 'CANAL_ONLY') {
    return { success: false, error: 'This tile level cannot be built in Rail Era' };
  }

  // Resolve Coal and Iron requirements
  const coalRes = resolveCoalRequirement(state, locationId, tileToBuild.costCoal);
  if (!coalRes.canFulfill) return { success: false, error: 'Cannot transport required coal' };

  const ironRes = resolveIronRequirement(state, tileToBuild.costIron);
  if (!ironRes.canFulfill) return { success: false, error: 'Cannot obtain required iron' };

  const totalCost = tileToBuild.costMoney + coalRes.moneyCost + ironRes.moneyCost;
  if (player.money < totalCost) {
    return { success: false, error: `Not enough money. Needs £${totalCost}, you have £${player.money}` };
  }

  // Apply state changes (immutable clone)
  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  // Pay money
  newPlayer.money -= totalCost;
  newPlayer.spentThisRound += totalCost;

  // Consume coal
  coalRes.tileSources.forEach((ts) => {
    const sLoc = newState.locations[ts.locationId];
    const sSlot = sLoc.slots.find((s) => s.id === ts.slotId);
    if (sSlot?.tile && sSlot.tile.resources > 0) {
      sSlot.tile.resources--;
      if (sSlot.tile.resources === 0) {
        sSlot.tile.flipped = true;
        const owner = newState.players[sSlot.tile.ownerId];
        owner.incomeLevel = advanceIncome(owner.incomeLevel, sSlot.tile.linkPoints);
      }
    }
  });
  if (coalRes.marketCount > 0) {
    const { newMarket } = buyCoalFromMarket(newState.market, coalRes.marketCount);
    newState.market = newMarket;
  }

  // Consume iron
  ironRes.tileSources.forEach((ts) => {
    const sLoc = newState.locations[ts.locationId];
    const sSlot = sLoc.slots.find((s) => s.id === ts.slotId);
    if (sSlot?.tile && sSlot.tile.resources > 0) {
      sSlot.tile.resources--;
      if (sSlot.tile.resources === 0) {
        sSlot.tile.flipped = true;
        const owner = newState.players[sSlot.tile.ownerId];
        owner.incomeLevel = advanceIncome(owner.incomeLevel, sSlot.tile.linkPoints);
      }
    }
  });
  if (ironRes.marketCount > 0) {
    const { newMarket } = buyIronFromMarket(newState.market, ironRes.marketCount);
    newState.market = newMarket;
  }

  // Discard card from hand
  newPlayer.hand = newPlayer.hand.filter((c) => c.id !== cardId);
  newState.discardPile.push(card);

  // Remove tile from player mat
  newPlayer.mats[industryType].shift();

  // Create placed tile on board
  let initialRes = tileToBuild.initialResources;
  const targetSlot = newState.locations[locationId].slots.find((s) => s.id === slotId)!;

  const placedTile: PlacedTile = {
    id: `placed_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    ownerId: playerId,
    type: industryType,
    level: tileToBuild.level,
    resources: initialRes,
    flipped: false,
    vp: tileToBuild.vp,
    linkPoints: tileToBuild.linkPoints
  };

  // Immediate market sales for Coal Mine or Iron Works:
  if (industryType === 'IRON_WORKS' && initialRes > 0) {
    const { profit, remainingResources, newMarket } = sellIronToMarket(newState.market, initialRes);
    newPlayer.money += profit;
    placedTile.resources = remainingResources;
    newState.market = newMarket;
    if (remainingResources === 0) {
      placedTile.flipped = true;
      newPlayer.incomeLevel = advanceIncome(newPlayer.incomeLevel, tileToBuild.incomeBonus);
    }
  } else if (industryType === 'COAL_MINE' && initialRes > 0) {
    // If connected to market/merchant, sell coal immediately
    const { hasMarketAccess } = findConnectedCoalSources(newState, locationId);
    if (hasMarketAccess) {
      const { profit, remainingResources, newMarket } = sellCoalToMarket(newState.market, initialRes);
      newPlayer.money += profit;
      placedTile.resources = remainingResources;
      newState.market = newMarket;
      if (remainingResources === 0) {
        placedTile.flipped = true;
        newPlayer.incomeLevel = advanceIncome(newPlayer.incomeLevel, tileToBuild.incomeBonus);
      }
    }
  }

  targetSlot.tile = placedTile;

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} built Level ${tileToBuild.level} ${industryType.replace('_', ' ')} in ${loc.name} (£${totalCost}).`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Action: NETWORK (Build Canal or Rail link)
 */
export const executeNetworkAction = (
  state: GameState,
  playerId: PlayerId,
  cardId: string,
  connectionId: string
): { success: boolean; error?: string; newState?: GameState } => {
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return { success: false, error: 'Card not found in hand' };

  const conn = state.connections.find((c) => c.id === connectionId);
  if (!conn) return { success: false, error: 'Connection not found' };
  if (conn.ownerId) return { success: false, error: 'Connection already built' };

  if (conn.allowedEra === 'RAIL_ONLY' && state.era === 'CANAL') {
    return { success: false, error: 'This route can only be built in Rail Era' };
  }

  // Network presence check: connection must connect to player's existing network
  const hasPresence = playerHasPresenceOnBoard(state, playerId);
  if (hasPresence) {
    const connectsToNetwork =
      isLocationInPlayerNetwork(state, playerId, conn.from) ||
      isLocationInPlayerNetwork(state, playerId, conn.to);
    if (!connectsToNetwork) {
      return { success: false, error: 'Link must connect to your existing network' };
    }
  }

  // Cost calculation
  let moneyCost = 0;
  let coalNeeded = 0;

  if (state.era === 'CANAL') {
    moneyCost = 3; // Canal costs £3
  } else {
    moneyCost = 5; // Rail costs £5 + 1 coal
    coalNeeded = 1;
  }

  let coalMoney = 0;
  let coalSources: { locationId: string; slotId: string }[] = [];
  let coalMarketCount = 0;

  if (coalNeeded > 0) {
    const coalRes = resolveCoalRequirement(state, conn.from, coalNeeded);
    if (!coalRes.canFulfill) {
      const coalRes2 = resolveCoalRequirement(state, conn.to, coalNeeded);
      if (!coalRes2.canFulfill) {
        return { success: false, error: 'Cannot connect to a coal source for rail construction' };
      }
      coalMoney = coalRes2.moneyCost;
      coalSources = coalRes2.tileSources;
      coalMarketCount = coalRes2.marketCount;
    } else {
      coalMoney = coalRes.moneyCost;
      coalSources = coalRes.tileSources;
      coalMarketCount = coalRes.marketCount;
    }
  }

  const totalCost = moneyCost + coalMoney;
  if (player.money < totalCost) {
    return { success: false, error: `Not enough money. Needs £${totalCost}, you have £${player.money}` };
  }

  // Apply state updates
  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  newPlayer.money -= totalCost;
  newPlayer.spentThisRound += totalCost;

  // Consume coal
  coalSources.forEach((ts) => {
    const sLoc = newState.locations[ts.locationId];
    const sSlot = sLoc.slots.find((s) => s.id === ts.slotId);
    if (sSlot?.tile && sSlot.tile.resources > 0) {
      sSlot.tile.resources--;
      if (sSlot.tile.resources === 0) {
        sSlot.tile.flipped = true;
        const owner = newState.players[sSlot.tile.ownerId];
        owner.incomeLevel = advanceIncome(owner.incomeLevel, sSlot.tile.linkPoints);
      }
    }
  });
  if (coalMarketCount > 0) {
    const { newMarket } = buyCoalFromMarket(newState.market, coalMarketCount);
    newState.market = newMarket;
  }

  // Build link
  const targetConn = newState.connections.find((c) => c.id === connectionId)!;
  targetConn.ownerId = playerId;
  targetConn.builtEra = state.era;

  newPlayer.hand = newPlayer.hand.filter((c) => c.id !== cardId);
  newState.discardPile.push(card);

  const locFrom = newState.locations[conn.from]?.name || conn.from;
  const locTo = newState.locations[conn.to]?.name || conn.to;

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} built a ${state.era === 'CANAL' ? 'Canal' : 'Rail'} link between ${locFrom} and ${locTo} (£${totalCost}).`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Action: DEVELOP (Remove lowest tiles from mat using iron)
 */
export const executeDevelopAction = (
  state: GameState,
  playerId: PlayerId,
  cardId: string,
  developments: IndustryType[] // 1 or 2 industries to develop
): { success: boolean; error?: string; newState?: GameState } => {
  if (developments.length < 1 || developments.length > 2) {
    return { success: false, error: 'Must choose 1 or 2 tiles to develop' };
  }

  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return { success: false, error: 'Card not found in hand' };

  // Check canDevelop
  for (const ind of developments) {
    const tiles = player.mats[ind];
    if (!tiles || tiles.length === 0) {
      return { success: false, error: `No remaining tiles on ${ind} track to develop` };
    }
    if (!tiles[0].canDevelop) {
      return { success: false, error: `Level ${tiles[0].level} ${ind} cannot be developed` };
    }
  }

  const ironNeeded = developments.length;
  const ironRes = resolveIronRequirement(state, ironNeeded);
  if (!ironRes.canFulfill) return { success: false, error: 'Cannot fulfill required iron' };

  if (player.money < ironRes.moneyCost) {
    return { success: false, error: `Not enough money for iron (£${ironRes.moneyCost})` };
  }

  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  newPlayer.money -= ironRes.moneyCost;
  newPlayer.spentThisRound += ironRes.moneyCost;

  // Consume iron
  ironRes.tileSources.forEach((ts) => {
    const sLoc = newState.locations[ts.locationId];
    const sSlot = sLoc.slots.find((s) => s.id === ts.slotId);
    if (sSlot?.tile && sSlot.tile.resources > 0) {
      sSlot.tile.resources--;
      if (sSlot.tile.resources === 0) {
        sSlot.tile.flipped = true;
        const owner = newState.players[sSlot.tile.ownerId];
        owner.incomeLevel = advanceIncome(owner.incomeLevel, sSlot.tile.linkPoints);
      }
    }
  });
  if (ironRes.marketCount > 0) {
    const { newMarket } = buyIronFromMarket(newState.market, ironRes.marketCount);
    newState.market = newMarket;
  }

  // Remove developed tiles from mat
  developments.forEach((ind) => {
    newPlayer.mats[ind].shift();
  });

  newPlayer.hand = newPlayer.hand.filter((c) => c.id !== cardId);
  newState.discardPile.push(card);

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} developed: ${developments.map((d) => d.replace('_', ' ')).join(', ')} (Iron cost: £${ironRes.moneyCost}).`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Action: SELL (Flip Cotton, Pottery, or Manufactured Goods)
 */
export const executeSellAction = (
  state: GameState,
  playerId: PlayerId,
  cardId: string,
  sales: { locationId: string; slotId: string; merchantLocationId: string }[]
): { success: boolean; error?: string; newState?: GameState } => {
  if (sales.length === 0) return { success: false, error: 'No items selected to sell' };

  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return { success: false, error: 'Card not found in hand' };

  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  for (const sale of sales) {
    const loc = newState.locations[sale.locationId];
    const slot = loc?.slots.find((s) => s.id === sale.slotId);
    if (!slot?.tile || slot.tile.ownerId !== playerId || slot.tile.flipped) {
      return { success: false, error: 'Invalid tile selected to sell' };
    }

    const merchantLoc = newState.locations[sale.merchantLocationId];
    if (!merchantLoc?.isMerchant || !merchantLoc.merchantDemands?.includes(slot.tile.type)) {
      return { success: false, error: `Merchant at ${merchantLoc?.name} does not accept ${slot.tile.type}` };
    }

    // Check beer requirement
    const beerSources = findAvailableBeerSources(newState, playerId, sale.locationId);
    let beerConsumed = false;

    // Prefer merchant beer first
    if (merchantLoc.hasMerchantBeer) {
      merchantLoc.hasMerchantBeer = false;
      beerConsumed = true;
    } else if (beerSources.ownBreweries.length > 0) {
      const bSource = beerSources.ownBreweries[0];
      const bLoc = newState.locations[bSource.locationId];
      const bSlot = bLoc.slots.find((s) => s.id === bSource.slotId);
      if (bSlot?.tile && bSlot.tile.resources > 0) {
        bSlot.tile.resources--;
        if (bSlot.tile.resources === 0) {
          bSlot.tile.flipped = true;
          newPlayer.incomeLevel = advanceIncome(newPlayer.incomeLevel, bSlot.tile.linkPoints);
        }
        beerConsumed = true;
      }
    } else if (beerSources.connectedBreweries.length > 0) {
      const bSource = beerSources.connectedBreweries[0];
      const bLoc = newState.locations[bSource.locationId];
      const bSlot = bLoc.slots.find((s) => s.id === bSource.slotId);
      if (bSlot?.tile && bSlot.tile.resources > 0) {
        bSlot.tile.resources--;
        if (bSlot.tile.resources === 0) {
          bSlot.tile.flipped = true;
          const bOwner = newState.players[bSlot.tile.ownerId];
          bOwner.incomeLevel = advanceIncome(bOwner.incomeLevel, bSlot.tile.linkPoints);
        }
        beerConsumed = true;
      }
    }

    if (!beerConsumed) {
      return { success: false, error: 'No available beer barrels to sell this product' };
    }

    // Flip the tile!
    slot.tile.flipped = true;
    newPlayer.incomeLevel = advanceIncome(newPlayer.incomeLevel, slot.tile.linkPoints);

    // Merchant bonus
    if (merchantLoc.merchantBonusMoney) newPlayer.money += merchantLoc.merchantBonusMoney;
    if (merchantLoc.merchantBonusVP) newPlayer.victoryPoints += merchantLoc.merchantBonusVP;
    if (merchantLoc.merchantBonusIncome) {
      newPlayer.incomeLevel = advanceIncome(newPlayer.incomeLevel, merchantLoc.merchantBonusIncome);
    }
  }

  newPlayer.hand = newPlayer.hand.filter((c) => c.id !== cardId);
  newState.discardPile.push(card);

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} sold ${sales.length} product(s) to merchants!`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Action: LOAN (Gain £30, reduce income by 3)
 */
export const executeLoanAction = (
  state: GameState,
  playerId: PlayerId,
  cardId: string
): { success: boolean; error?: string; newState?: GameState } => {
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return { success: false, error: 'Card not found in hand' };

  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  newPlayer.money += 30;
  newPlayer.incomeLevel = reduceIncome(newPlayer.incomeLevel, 3);

  newPlayer.hand = newPlayer.hand.filter((c) => c.id !== cardId);
  newState.discardPile.push(card);

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} took a loan of £30 (Income reduced to ${newPlayer.incomeLevel}).`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Action: SCOUT (Discard 3 cards for 1 wild location + 1 wild industry)
 */
export const executeScoutAction = (
  state: GameState,
  playerId: PlayerId,
  cardIds: string[]
): { success: boolean; error?: string; newState?: GameState } => {
  if (cardIds.length !== 3) {
    return { success: false, error: 'Must discard exactly 3 cards to scout' };
  }

  const player = state.players[playerId];
  const discardedCards = player.hand.filter((c) => cardIds.includes(c.id));
  if (discardedCards.length !== 3) {
    return { success: false, error: 'Cards not found in hand' };
  }

  const newState: GameState = JSON.parse(JSON.stringify(state));
  const newPlayer = newState.players[playerId];

  newPlayer.hand = newPlayer.hand.filter((c) => !cardIds.includes(c.id));
  newState.discardPile.push(...discardedCards);

  // Add 1 Wild Location and 1 Wild Industry
  newPlayer.hand.push({
    id: `wild_loc_${Date.now()}`,
    type: 'WILD_LOCATION',
    name: 'Wild Location'
  });
  newPlayer.hand.push({
    id: `wild_ind_${Date.now()}`,
    type: 'WILD_INDUSTRY',
    name: 'Wild Industry'
  });

  newState.log.unshift({
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    playerId,
    message: `${newPlayer.name} scouted and took 1 Wild Location and 1 Wild Industry.`,
    type: 'ACTION'
  });

  return { success: true, newState };
};

/**
 * Pass turn / End action
 */
export const advanceTurn = (state: GameState): GameState => {
  const newState: GameState = JSON.parse(JSON.stringify(state));

  newState.actionsRemaining--;

  if (newState.actionsRemaining > 0) {
    return newState;
  }

  // Turn finished for current active player
  const nextPlayerIndex = newState.activePlayerIndex + 1;

  if (nextPlayerIndex < newState.turnOrder.length) {
    // Next player in current round
    newState.activePlayerIndex = nextPlayerIndex;
    newState.actionsRemaining = 2;
    return newState;
  }

  // Round finished!
  return endRound(newState);
};

/**
 * End of Round: Collect income, refill hands, determine new turn order
 */
export const endRound = (state: GameState): GameState => {
  const newState: GameState = JSON.parse(JSON.stringify(state));

  // 1. Collect income
  Object.values(newState.players).forEach((p) => {
    p.money = Math.max(0, p.money + p.incomeLevel);
    newState.log.unshift({
      id: `log_inc_${Date.now()}_${p.id}`,
      timestamp: Date.now(),
      playerId: p.id,
      message: `${p.name} collected income: ${p.incomeLevel >= 0 ? '+' : ''}£${p.incomeLevel} (Total money: £${p.money}).`,
      type: 'INCOME'
    });
  });

  // 2. Refill hands from deck
  Object.values(newState.players).forEach((p) => {
    while (p.hand.length < 8 && newState.deck.length > 0) {
      p.hand.push(newState.deck.shift()!);
    }
  });

  // 3. Determine turn order based on spent money (least spent goes first)
  const playersList = Object.values(newState.players);
  playersList.sort((a, b) => {
    if (a.spentThisRound !== b.spentThisRound) {
      return a.spentThisRound - b.spentThisRound;
    }
    // Maintain relative turn order in tie
    return newState.turnOrder.indexOf(a.id) - newState.turnOrder.indexOf(b.id);
  });

  newState.turnOrder = playersList.map((p) => p.id);
  playersList.forEach((p) => {
    p.spentThisRound = 0;
  });

  newState.round++;
  newState.activePlayerIndex = 0;
  newState.actionsRemaining = 2;

  // Check if era should end (when deck is empty and players have 0 cards in hand)
  const allHandsEmpty = Object.values(newState.players).every((p) => p.hand.length === 0);
  if (newState.deck.length === 0 && allHandsEmpty) {
    if (newState.era === 'CANAL') {
      return transitionToRailEra(newState);
    } else {
      return endGame(newState);
    }
  }

  return newState;
};

/**
 * End of Canal Era: score canal links, remove level 1 tiles, setup Rail era
 */
export const transitionToRailEra = (state: GameState): GameState => {
  const newState: GameState = JSON.parse(JSON.stringify(state));

  // Score Canal Era links & flipped tiles
  scoreEra(newState, 'CANAL');

  // Remove ALL Level 1 tiles from board
  Object.values(newState.locations).forEach((loc) => {
    loc.slots.forEach((s) => {
      if (s.tile && s.tile.level === 1) {
        s.tile = undefined;
      }
    });
  });

  // Remove ALL Canal links
  newState.connections.forEach((c) => {
    c.ownerId = undefined;
    c.builtEra = undefined;
  });

  // Refill merchant beers
  Object.values(newState.locations).forEach((loc) => {
    if (loc.isMerchant) {
      loc.hasMerchantBeer = true;
    }
  });

  // Reshuffle deck for Rail Era
  newState.era = 'RAIL';
  newState.round = 1;
  newState.deck = generateDeck();
  newState.discardPile = [];

  // Deal 8 cards to each player
  Object.values(newState.players).forEach((p) => {
    p.hand = newState.deck.splice(0, 8);
  });

  newState.log.unshift({
    id: `log_rail_${Date.now()}`,
    timestamp: Date.now(),
    playerId: newState.turnOrder[0],
    message: 'Canal Era ended and scored. Welcome to the Rail Era!',
    type: 'ERA'
  });

  return newState;
};

/**
 * Score Era: Link VP and Flipped Tile VP
 */
export const scoreEra = (state: GameState, era: Era) => {
  // 1. Score Links: 1 VP per link icon on adjacent flipped tiles
  state.connections.forEach((c) => {
    if (c.ownerId) {
      const locFrom = state.locations[c.from];
      const locTo = state.locations[c.to];

      let linkPoints = 0;
      locFrom?.slots.forEach((s) => {
        if (s.tile && s.tile.flipped) linkPoints += s.tile.linkPoints;
      });
      locTo?.slots.forEach((s) => {
        if (s.tile && s.tile.flipped) linkPoints += s.tile.linkPoints;
      });

      const owner = state.players[c.ownerId];
      if (owner) {
        owner.victoryPoints += linkPoints;
      }
    }
  });

  // 2. Score Flipped Tiles
  Object.values(state.locations).forEach((loc) => {
    loc.slots.forEach((s) => {
      if (s.tile && s.tile.flipped) {
        const owner = state.players[s.tile.ownerId];
        if (owner) {
          owner.victoryPoints += s.tile.vp;
        }
      }
    });
  });
};

/**
 * Game Over & Final Scoring
 */
export const endGame = (state: GameState): GameState => {
  const newState: GameState = JSON.parse(JSON.stringify(state));

  // Score Rail Era links & flipped tiles
  scoreEra(newState, 'RAIL');

  // Score remaining money: 1 VP per £10
  const scores: Record<PlayerId, { linkVP: number; tileVP: number; moneyVP: number; totalVP: number }> = {} as any;

  let topScore = -1;
  let winnerId: PlayerId = 'p1';

  Object.values(newState.players).forEach((p) => {
    const moneyVP = Math.floor(p.money / 10);
    p.victoryPoints += moneyVP;

    scores[p.id] = {
      linkVP: 0,
      tileVP: 0,
      moneyVP,
      totalVP: p.victoryPoints
    };

    if (p.victoryPoints > topScore) {
      topScore = p.victoryPoints;
      winnerId = p.id;
    }
  });

  newState.phase = 'GAME_OVER';
  newState.winner = winnerId;
  newState.scores = scores;

  newState.log.unshift({
    id: `log_end_${Date.now()}`,
    timestamp: Date.now(),
    playerId: winnerId,
    message: `Game concluded! ${newState.players[winnerId].name} won with ${topScore} Victory Points!`,
    type: 'ERA'
  });

  return newState;
};
