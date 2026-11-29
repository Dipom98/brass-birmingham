import React, { useState } from 'react';
import { ActionType, GameState, IndustryType, PlayerId } from '../types/game';
import {
  executeBuildAction,
  executeDevelopAction,
  executeLoanAction,
  executeNetworkAction,
  executeScoutAction,
  executeSellAction,
  advanceTurn
} from '../engine/gameEngine';
import { Hammer, Share2, TrendingUp, DollarSign, Banknote, Compass, Check, X, AlertCircle } from 'lucide-react';

interface ActionPanelProps {
  state: GameState;
  activePlayerId: PlayerId;
  selectedCardIds: string[];
  selectedSlot: { locationId: string; slotId: string } | null;
  selectedConnectionId: string | null;
  selectedIndustry: IndustryType | null;
  onStateUpdate: (newState: GameState) => void;
  onClearSelections: () => void;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
  state,
  activePlayerId,
  selectedCardIds,
  selectedSlot,
  selectedConnectionId,
  selectedIndustry,
  onStateUpdate,
  onClearSelections
}) => {
  const [activeAction, setActiveAction] = useState<ActionType | null>('BUILD');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [developSelections, setDevelopSelections] = useState<IndustryType[]>([]);
  const [sellMerchantId, setSellMerchantId] = useState<string | null>(null);

  const player = state.players[activePlayerId];

  const handleExecuteBuild = () => {
    setErrorMessage(null);
    if (selectedCardIds.length === 0) {
      setErrorMessage('Please select a card from your hand first');
      return;
    }
    if (!selectedSlot) {
      setErrorMessage('Please click an empty town slot on the board to build');
      return;
    }

    const loc = state.locations[selectedSlot.locationId];
    const slot = loc?.slots.find((s) => s.id === selectedSlot.slotId);
    if (!slot) return;

    let targetIndustry = selectedIndustry;
    if (!targetIndustry) {
      if (slot.allowedTypes.length === 1) {
        targetIndustry = slot.allowedTypes[0];
      } else {
        setErrorMessage('Please select which industry to build from your mat');
        return;
      }
    }

    const res = executeBuildAction(
      state,
      activePlayerId,
      selectedCardIds[0],
      selectedSlot.locationId,
      selectedSlot.slotId,
      targetIndustry
    );

    if (res.success && res.newState) {
      onClearSelections();
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to build');
    }
  };

  const handleExecuteNetwork = () => {
    setErrorMessage(null);
    if (selectedCardIds.length === 0) {
      setErrorMessage('Please select a card from your hand');
      return;
    }
    if (!selectedConnectionId) {
      setErrorMessage('Please click a canal or rail route on the board');
      return;
    }

    const res = executeNetworkAction(state, activePlayerId, selectedCardIds[0], selectedConnectionId);
    if (res.success && res.newState) {
      onClearSelections();
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to build network link');
    }
  };

  const handleExecuteDevelop = () => {
    setErrorMessage(null);
    if (selectedCardIds.length === 0) {
      setErrorMessage('Please select a card from your hand');
      return;
    }
    if (developSelections.length === 0) {
      setErrorMessage('Please select 1 or 2 industries to develop');
      return;
    }

    const res = executeDevelopAction(state, activePlayerId, selectedCardIds[0], developSelections);
    if (res.success && res.newState) {
      onClearSelections();
      setDevelopSelections([]);
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to develop');
    }
  };

  const handleExecuteSell = () => {
    setErrorMessage(null);
    if (selectedCardIds.length === 0) {
      setErrorMessage('Please select a card from your hand');
      return;
    }
    if (!selectedSlot) {
      setErrorMessage('Please click one of your unflipped goods tiles on the board');
      return;
    }
    if (!sellMerchantId) {
      setErrorMessage('Please select a merchant port to sell to');
      return;
    }

    const res = executeSellAction(state, activePlayerId, selectedCardIds[0], [
      {
        locationId: selectedSlot.locationId,
        slotId: selectedSlot.slotId,
        merchantLocationId: sellMerchantId
      }
    ]);

    if (res.success && res.newState) {
      onClearSelections();
      setSellMerchantId(null);
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to sell goods');
    }
  };

  const handleExecuteLoan = () => {
    setErrorMessage(null);
    if (selectedCardIds.length === 0) {
      setErrorMessage('Please select a card from your hand to discard for the loan');
      return;
    }

    const res = executeLoanAction(state, activePlayerId, selectedCardIds[0]);
    if (res.success && res.newState) {
      onClearSelections();
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to take loan');
    }
  };

  const handleExecuteScout = () => {
    setErrorMessage(null);
    if (selectedCardIds.length !== 3) {
      setErrorMessage('Please select exactly 3 cards from your hand to discard for Scout');
      return;
    }

    const res = executeScoutAction(state, activePlayerId, selectedCardIds);
    if (res.success && res.newState) {
      onClearSelections();
      onStateUpdate(advanceTurn(res.newState));
    } else {
      setErrorMessage(res.error || 'Failed to scout');
    }
  };

  // Pass action (if stuck)
  const handlePassAction = () => {
    if (selectedCardIds.length === 0) {
      setErrorMessage('Select 1 card to discard when passing');
      return;
    }
    const cardId = selectedCardIds[0];
    const newState: GameState = JSON.parse(JSON.stringify(state));
    const p = newState.players[activePlayerId];
    const card = p.hand.find((c) => c.id === cardId);
    if (card) {
      p.hand = p.hand.filter((c) => c.id !== cardId);
      newState.discardPile.push(card);
      newState.log.unshift({
        id: `log_pass_${Date.now()}`,
        timestamp: Date.now(),
        playerId: activePlayerId,
        message: `${p.name} discarded ${card.name} and passed action.`,
        type: 'ACTION'
      });
      onClearSelections();
      onStateUpdate(advanceTurn(newState));
    }
  };

  const ACTIONS: { type: ActionType; label: string; icon: React.ReactNode; desc: string }[] = [
    { type: 'BUILD', label: 'Build', icon: <Hammer size={16} />, desc: 'Place industry tile in town' },
    { type: 'NETWORK', label: 'Network', icon: <Share2 size={16} />, desc: 'Build Canal or Rail route' },
    { type: 'DEVELOP', label: 'Develop', icon: <TrendingUp size={16} />, desc: 'Remove lower tier tiles with iron' },
    { type: 'SELL', label: 'Sell', icon: <DollarSign size={16} />, desc: 'Deliver goods to port merchant' },
    { type: 'LOAN', label: 'Loan', icon: <Banknote size={16} />, desc: 'Gain £30, reduce income by 3' },
    { type: 'SCOUT', label: 'Scout', icon: <Compass size={16} />, desc: 'Discard 3 cards for Wild cards' }
  ];

  return (
    <div className="bg-zinc-900/95 backdrop-blur border border-zinc-800 rounded-2xl p-3 shadow-2xl flex flex-col gap-3">
      {/* Action Buttons Tabs */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {ACTIONS.map((act) => {
          const isActive = activeAction === act.type;
          return (
            <button
              key={act.type}
              onClick={() => {
                setActiveAction(act.type);
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/25'
                  : 'bg-zinc-950/80 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800/80'
              }`}
            >
              {act.icon}
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action Details & Execution Panel */}
      <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3 flex flex-col gap-2.5">
        {activeAction === 'BUILD' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">
                1. Select Card &rarr; 2. Click Town Slot on Map &rarr; 3. Pick Industry from Mat
              </span>
              <span className="text-amber-400 font-mono text-[11px]">
                {selectedSlot
                  ? `Selected: ${state.locations[selectedSlot.locationId]?.name}`
                  : 'No slot selected'}
              </span>
            </div>
            <button
              onClick={handleExecuteBuild}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Check size={16} /> Confirm Build Action
            </button>
          </div>
        )}

        {activeAction === 'NETWORK' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">
                1. Select Card &rarr; 2. Click Canal/Rail Line on Map
              </span>
              <span className="text-amber-400 font-mono text-[11px]">
                {selectedConnectionId ? `Route: ${selectedConnectionId}` : 'No route selected'}
              </span>
            </div>
            <button
              onClick={handleExecuteNetwork}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Check size={16} /> Confirm Network (Build Link)
            </button>
          </div>
        )}

        {activeAction === 'DEVELOP' && (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-zinc-400">
              Select 1 or 2 industries to develop (costs 1 Iron per tile):
            </span>
            <div className="flex gap-2">
              {(['COTTON_MILL', 'POTTERY', 'MANUFACTURED_GOODS'] as IndustryType[]).map((ind) => {
                const isSelected = developSelections.includes(ind);
                return (
                  <button
                    key={ind}
                    onClick={() => {
                      if (isSelected) {
                        setDevelopSelections(developSelections.filter((i) => i !== ind));
                      } else if (developSelections.length < 2) {
                        setDevelopSelections([...developSelections, ind]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      isSelected
                        ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {ind.replace('_', ' ')}
                  </button>
                );
              })}
            </div>
            <button
              onClick={handleExecuteDevelop}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition mt-1"
            >
              <Check size={16} /> Confirm Develop ({developSelections.length} tiles)
            </button>
          </div>
        )}

        {activeAction === 'SELL' && (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-zinc-400">
              Select unflipped good tile on map, then choose merchant port:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Object.values(state.locations)
                .filter((l) => l.isMerchant)
                .map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSellMerchantId(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      sellMerchantId === m.id
                        ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.name} {m.hasMerchantBeer ? '🍺' : ''}
                  </button>
                ))}
            </div>
            <button
              onClick={handleExecuteSell}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition mt-1"
            >
              <Check size={16} /> Confirm Sell Goods
            </button>
          </div>
        )}

        {activeAction === 'LOAN' && (
          <div className="flex flex-col gap-2">
            <div className="text-xs text-zinc-300">
              Borrow <span className="text-amber-400 font-bold font-mono">£30</span> immediately from the Bank.
              Your income level will decrease by <span className="text-red-400 font-bold font-mono">3 steps</span> (from {player.incomeLevel} to {Math.max(-10, player.incomeLevel - 3)}).
            </div>
            <button
              onClick={handleExecuteLoan}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Check size={16} /> Take Loan (+£30)
            </button>
          </div>
        )}

        {activeAction === 'SCOUT' && (
          <div className="flex flex-col gap-2">
            <div className="text-xs text-zinc-300">
              Discard <span className="text-amber-400 font-bold">3 cards</span> from your hand to obtain 1 Wild Location and 1 Wild Industry Card.
              (Currently selected: {selectedCardIds.length}/3)
            </div>
            <button
              onClick={handleExecuteScout}
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Check size={16} /> Confirm Scout (3 Cards)
            </button>
          </div>
        )}

        {/* Error notification banner if validation fails */}
        {errorMessage && (
          <div className="flex items-center gap-2 p-2 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
            <AlertCircle size={15} className="shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Fallback Pass button */}
        <div className="flex justify-end">
          <button
            onClick={handlePassAction}
            className="text-[11px] text-zinc-500 hover:text-zinc-300 underline"
          >
            Discard selected card & pass action
          </button>
        </div>
      </div>
    </div>
  );
};
