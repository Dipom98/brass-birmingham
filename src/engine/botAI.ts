import {
  GameState,
  IndustryType,
  PlayerId
} from '../types/game';
import {
  advanceTurn,
  executeBuildAction,
  executeDevelopAction,
  executeLoanAction,
  executeNetworkAction,
  executeSellAction,
  isLocationInPlayerNetwork,
  playerHasPresenceOnBoard
} from './gameEngine';

/**
 * Executes a single smart action for the Bot
 */
export const runBotTurn = (
  state: GameState,
  botId: PlayerId
): { newState: GameState; actionTaken: string } => {
  const bot = state.players[botId];
  if (!bot || bot.hand.length === 0) {
    return { newState: advanceTurn(state), actionTaken: 'Passed' };
  }

  // 1. Check if low on money (< £8) -> take LOAN if income is reasonable (>-8)
  if (bot.money < 8 && bot.incomeLevel > -7) {
    const card = bot.hand[0];
    const res = executeLoanAction(state, botId, card.id);
    if (res.success && res.newState) {
      return { newState: advanceTurn(res.newState), actionTaken: 'Took a Loan (£30)' };
    }
  }

  // 2. Check if bot has any un-flipped industry tiles to SELL
  const sellCandidates: { locationId: string; slotId: string; merchantLocationId: string }[] = [];
  Object.values(state.locations).forEach((loc) => {
    loc.slots.forEach((s) => {
      if (
        s.tile &&
        s.tile.ownerId === botId &&
        !s.tile.flipped &&
        ['COTTON_MILL', 'POTTERY', 'MANUFACTURED_GOODS'].includes(s.tile.type)
      ) {
        // Find matching merchant connected to it
        Object.values(state.locations).forEach((mLoc) => {
          if (mLoc.isMerchant && mLoc.merchantDemands?.includes(s.tile!.type)) {
            sellCandidates.push({
              locationId: loc.id,
              slotId: s.id,
              merchantLocationId: mLoc.id
            });
          }
        });
      }
    });
  });

  if (sellCandidates.length > 0) {
    const card = bot.hand[0];
    const res = executeSellAction(state, botId, card.id, [sellCandidates[0]]);
    if (res.success && res.newState) {
      return { newState: advanceTurn(res.newState), actionTaken: 'Sold Goods to Merchant' };
    }
  }

  // 3. Try BUILD action
  const hasPresence = playerHasPresenceOnBoard(state, botId);

  // Iterate over cards in hand
  for (const card of bot.hand) {
    // If Location card, try building in that location
    if (card.type === 'LOCATION' && card.targetLocationId) {
      const loc = state.locations[card.targetLocationId];
      if (loc) {
        for (const slot of loc.slots) {
          if (!slot.tile) {
            for (const indType of slot.allowedTypes) {
              const res = executeBuildAction(state, botId, card.id, loc.id, slot.id, indType);
              if (res.success && res.newState) {
                return {
                  newState: advanceTurn(res.newState),
                  actionTaken: `Built ${indType.replace('_', ' ')} in ${loc.name}`
                };
              }
            }
          }
        }
      }
    }

    // If Industry card or Wild
    const targetTypes: IndustryType[] =
      card.type === 'INDUSTRY' && card.targetIndustryType
        ? [card.targetIndustryType]
        : ['COAL_MINE', 'IRON_WORKS', 'COTTON_MILL', 'BREWERY', 'MANUFACTURED_GOODS', 'POTTERY'];

    for (const indType of targetTypes) {
      for (const loc of Object.values(state.locations)) {
        if (loc.isMerchant) continue;
        if (hasPresence && !isLocationInPlayerNetwork(state, botId, loc.id)) continue;

        for (const slot of loc.slots) {
          if (!slot.tile && slot.allowedTypes.includes(indType)) {
            const res = executeBuildAction(state, botId, card.id, loc.id, slot.id, indType);
            if (res.success && res.newState) {
              return {
                newState: advanceTurn(res.newState),
                actionTaken: `Built ${indType.replace('_', ' ')} in ${loc.name}`
              };
            }
          }
        }
      }
    }
  }

  // 4. Try NETWORK action (expand canal or rail)
  const candidateConnections = state.connections.filter(
    (c) =>
      !c.ownerId &&
      (state.era === 'RAIL' || c.allowedEra !== 'RAIL_ONLY') &&
      (!hasPresence ||
        isLocationInPlayerNetwork(state, botId, c.from) ||
        isLocationInPlayerNetwork(state, botId, c.to))
  );

  if (candidateConnections.length > 0 && bot.hand.length > 0) {
    const card = bot.hand[0];
    for (const conn of candidateConnections) {
      const res = executeNetworkAction(state, botId, card.id, conn.id);
      if (res.success && res.newState) {
        return {
          newState: advanceTurn(res.newState),
          actionTaken: `Built ${state.era === 'CANAL' ? 'Canal' : 'Rail'} Link`
        };
      }
    }
  }

  // 5. Try DEVELOP action
  const devCandidates: IndustryType[] = ['COTTON_MILL', 'MANUFACTURED_GOODS', 'POTTERY'];
  const availableToDev = devCandidates.filter((ind) => {
    const tiles = bot.mats[ind];
    return tiles && tiles.length > 0 && tiles[0].canDevelop;
  });

  if (availableToDev.length > 0 && bot.hand.length > 0) {
    const card = bot.hand[0];
    const res = executeDevelopAction(state, botId, card.id, [availableToDev[0]]);
    if (res.success && res.newState) {
      return {
        newState: advanceTurn(res.newState),
        actionTaken: `Developed ${availableToDev[0].replace('_', ' ')}`
      };
    }
  }

  // 6. Fallback: Take a Loan if cards available
  if (bot.hand.length > 0 && bot.incomeLevel > -10) {
    const card = bot.hand[0];
    const res = executeLoanAction(state, botId, card.id);
    if (res.success && res.newState) {
      return { newState: advanceTurn(res.newState), actionTaken: 'Took a Loan (£30)' };
    }
  }

  // 7. Last resort: Discard first card and pass
  const fallbackCard = bot.hand[0];
  const newState: GameState = JSON.parse(JSON.stringify(state));
  newState.players[botId].hand = newState.players[botId].hand.filter((c) => c.id !== fallbackCard.id);
  newState.discardPile.push(fallbackCard);
  newState.log.unshift({
    id: `log_bot_pass_${Date.now()}`,
    timestamp: Date.now(),
    playerId: botId,
    message: `${bot.name} discarded ${fallbackCard.name} and passed action.`,
    type: 'BOT'
  });

  return { newState: advanceTurn(newState), actionTaken: 'Discarded & Passed' };
};
