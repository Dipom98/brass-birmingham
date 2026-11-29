import React, { useState, useEffect, useRef } from 'react';
import { GameState, IndustryType, PlayerColor, PlayerId } from './types/game';
import { createInitialGameState, isLocationInPlayerNetwork } from './engine/gameEngine';
import { runBotTurn } from './engine/botAI';
import { Board } from './components/Board';
import { HeaderHUD } from './components/HeaderHUD';
import { HandCards } from './components/HandCards';
import { ActionPanel } from './components/ActionPanel';
import { PlayerMat } from './components/PlayerMat';
import { MarketDisplay } from './components/MarketDisplay';
import { PassPlayModal } from './components/PassPlayModal';
import { GameOverModal } from './components/GameOverModal';
import { ModeSelectModal } from './components/ModeSelectModal';
import { RulesModal } from './components/RulesModal';
import { LogDrawer } from './components/LogDrawer';
import { Layers, ChevronUp, ChevronDown } from 'lucide-react';

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ locationId: string; slotId: string } | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType | null>(null);

  const [isPassingDevice, setIsPassingDevice] = useState<boolean>(false);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isLogOpen, setIsLogOpen] = useState<boolean>(false);
  const [isMatExpanded, setIsMatExpanded] = useState<boolean>(false);
  const [botThinking, setBotThinking] = useState<boolean>(false);

  const prevActivePlayerRef = useRef<PlayerId | null>(null);

  // Initialize or Reset Game
  const handleStartGame = (mode: 'SOLO' | 'HOTSEAT', playerCount: number) => {
    const initial = createInitialGameState(mode, playerCount);
    setGameState(initial);
    setSelectedCardIds([]);
    setSelectedSlot(null);
    setSelectedConnectionId(null);
    setSelectedIndustry(null);
    prevActivePlayerRef.current = initial.turnOrder[0];
  };

  // Turn handover detection for hotseat
  useEffect(() => {
    if (!gameState) return;
    const currentActiveId = gameState.turnOrder[gameState.activePlayerIndex];
    const currentPlayer = gameState.players[currentActiveId];

    if (
      gameState.gameMode === 'HOTSEAT' &&
      prevActivePlayerRef.current &&
      prevActivePlayerRef.current !== currentActiveId &&
      !currentPlayer.isBot
    ) {
      setIsPassingDevice(true);
    }
    prevActivePlayerRef.current = currentActiveId;
  }, [gameState?.activePlayerIndex, gameState?.round]);

  // Bot Turn Automation
  useEffect(() => {
    if (!gameState || gameState.phase === 'GAME_OVER') return;
    const currentActiveId = gameState.turnOrder[gameState.activePlayerIndex];
    const currentPlayer = gameState.players[currentActiveId];

    if (currentPlayer && currentPlayer.isBot && !botThinking) {
      setBotThinking(true);
      const timer = setTimeout(() => {
        const { newState } = runBotTurn(gameState, currentActiveId);
        setGameState(newState);
        setBotThinking(false);
      }, 900);

      return () => clearTimeout(timer);
    }
  }, [gameState, botThinking]);

  if (!gameState) {
    return <ModeSelectModal onStartGame={handleStartGame} />;
  }

  const activePlayerId = gameState.turnOrder[gameState.activePlayerIndex];
  const activePlayer = gameState.players[activePlayerId];

  // Helper toggle cards
  const handleToggleCard = (cardId: string) => {
    if (selectedCardIds.includes(cardId)) {
      setSelectedCardIds(selectedCardIds.filter((id) => id !== cardId));
    } else {
      // Toggle card (or multi-select up to 3 for scout)
      setSelectedCardIds([cardId]);
    }
  };

  const handleSelectSlot = (locationId: string, slotId: string) => {
    setSelectedSlot({ locationId, slotId });
  };

  const handleSelectConnection = (connectionId: string) => {
    setSelectedConnectionId(connectionId);
  };

  const clearSelections = () => {
    setSelectedCardIds([]);
    setSelectedSlot(null);
    setSelectedConnectionId(null);
    setSelectedIndustry(null);
  };

  const playerColorsMap = Object.keys(gameState.players).reduce((acc, pid) => {
    acc[pid] = gameState.players[pid as PlayerId].color;
    return acc;
  }, {} as Record<string, PlayerColor>);

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden select-none">
      {/* Top HUD Header */}
      <HeaderHUD
        state={gameState}
        onOpenRules={() => setIsRulesOpen(true)}
        onOpenLog={() => setIsLogOpen(true)}
        onResetGame={() => setGameState(null)}
      />

      {/* Main Play Area */}
      <div className="flex-1 relative flex flex-col md:flex-row overflow-hidden">
        {/* Board Canvas */}
        <div className="flex-1 h-full relative">
          <Board
            state={gameState}
            selectedSlotId={selectedSlot?.slotId || null}
            selectedConnectionId={selectedConnectionId}
            onSelectSlot={handleSelectSlot}
            onSelectConnection={handleSelectConnection}
          />

          {/* Floating Market Widget */}
          <div className="absolute top-4 left-4 z-20">
            <MarketDisplay market={gameState.market} />
          </div>

          {/* Bot thinking indicator overlay */}
          {botThinking && (
            <div className="absolute top-20 left-4 z-20 bg-zinc-900/90 border border-amber-500/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono text-amber-300 shadow-xl animate-pulse">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>{activePlayer.name} is thinking...</span>
            </div>
          )}
        </div>

        {/* Collapsible / Floating Player Mat (for desktop side or drawer) */}
        <div
          className={`fixed md:static bottom-0 inset-x-0 md:w-96 md:h-full bg-zinc-950/95 border-t md:border-t-0 md:border-l border-zinc-800 z-30 transition-transform duration-300 flex flex-col ${
            isMatExpanded ? 'translate-y-0' : 'translate-y-[calc(100%-48px)] md:translate-y-0'
          }`}
        >
          {/* Mobile drawer drag handle */}
          <button
            onClick={() => setIsMatExpanded(!isMatExpanded)}
            className="md:hidden h-12 bg-zinc-900 flex items-center justify-between px-4 border-b border-zinc-800 text-xs font-bold text-zinc-300"
          >
            <span className="flex items-center gap-2">
              <Layers size={16} className="text-amber-400" />
              <span>Player Dashboard & Mat</span>
            </span>
            {isMatExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
            <PlayerMat
              player={activePlayer}
              selectedIndustry={selectedIndustry}
              onSelectIndustryToBuild={(type) => setSelectedIndustry(type)}
            />

            <ActionPanel
              state={gameState}
              activePlayerId={activePlayerId}
              selectedCardIds={selectedCardIds}
              selectedSlot={selectedSlot}
              selectedConnectionId={selectedConnectionId}
              selectedIndustry={selectedIndustry}
              onStateUpdate={(st) => setGameState(st)}
              onClearSelections={clearSelections}
            />
          </div>
        </div>
      </div>

      {/* Bottom Dock: Hand Cards */}
      <footer className="h-44 bg-zinc-950/95 border-t border-zinc-800/90 flex flex-col justify-center px-2 z-20 shrink-0">
        <div className="flex items-center justify-between px-3 text-[11px] text-zinc-400 font-mono">
          <span>{activePlayer.name}'s Hand ({activePlayer.hand.length} cards)</span>
          <span>{selectedCardIds.length > 0 ? 'Card selected for action' : 'Select a card to play'}</span>
        </div>
        <HandCards
          cards={activePlayer.hand}
          selectedCardIds={selectedCardIds}
          onToggleCard={handleToggleCard}
        />
      </footer>

      {/* Modals & Drawers */}
      {isPassingDevice && (
        <PassPlayModal
          nextPlayer={activePlayer}
          onConfirmReady={() => setIsPassingDevice(false)}
        />
      )}

      {gameState.phase === 'GAME_OVER' && (
        <GameOverModal
          state={gameState}
          onRestart={() => setGameState(null)}
        />
      )}

      {isRulesOpen && <RulesModal onClose={() => setIsRulesOpen(false)} />}

      {isLogOpen && (
        <LogDrawer
          logs={gameState.log}
          playerColors={playerColorsMap}
          onClose={() => setIsLogOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
