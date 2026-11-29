import React from 'react';
import { GameState, PlayerColor } from '../types/game';
import { BookOpen, ScrollText, RotateCcw } from 'lucide-react';

interface HeaderHUDProps {
  state: GameState;
  onOpenRules: () => void;
  onOpenLog: () => void;
  onResetGame: () => void;
}

const PLAYER_COLORS_HEX: Record<PlayerColor, string> = {
  RED: '#dc2626',
  PURPLE: '#9333ea',
  YELLOW: '#eab308',
  TEAL: '#14b8a6'
};

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  state,
  onOpenRules,
  onOpenLog,
  onResetGame
}) => {
  const activePlayer = state.players[state.turnOrder[state.activePlayerIndex]];

  return (
    <header className="h-14 bg-zinc-900/90 backdrop-blur border-b border-zinc-800 px-3 md:px-6 flex items-center justify-between shadow-lg z-30 shrink-0">
      {/* Left: Game Title & Era */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏭</span>
          <h1 className="font-serif font-black tracking-wider text-sm md:text-base text-zinc-100 hidden sm:inline">
            BRASS: BIRMINGHAM
          </h1>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-950 px-2.5 py-1 rounded-full border border-zinc-800 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-zinc-300 font-bold">
            {state.era === 'CANAL' ? '⛵ Canal Era' : '🚂 Rail Era'}
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400">R{state.round}</span>
        </div>
      </div>

      {/* Center: Turn Order Track & Active Player */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-zinc-950/80 px-2.5 py-1 rounded-xl border border-zinc-800">
          <span className="text-[11px] text-zinc-400 font-mono hidden md:inline">Turn:</span>
          {state.turnOrder.map((pid, idx) => {
            const p = state.players[pid];
            const isActive = idx === state.activePlayerIndex;
            return (
              <div
                key={pid}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-amber-300 ring-2 ring-amber-400 font-bold scale-105'
                    : 'text-zinc-500 opacity-60'
                }`}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PLAYER_COLORS_HEX[p.color] }}
                />
                <span className="text-xs truncate max-w-[70px]">{p.name}</span>
                {isActive && (
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1 rounded font-mono">
                    {state.actionsRemaining} left
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Actions / Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenLog}
          className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl border border-zinc-800 transition"
          title="Game History Log"
        >
          <ScrollText size={17} />
        </button>
        <button
          onClick={onOpenRules}
          className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl border border-zinc-800 transition"
          title="Brass Rules Guide"
        >
          <BookOpen size={17} />
        </button>
        <button
          onClick={onResetGame}
          className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition"
          title="Restart Game"
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </header>
  );
};
