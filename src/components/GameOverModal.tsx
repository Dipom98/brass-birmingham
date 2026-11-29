import React, { useEffect } from 'react';
import { GameState, PlayerColor } from '../types/game';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw } from 'lucide-react';

interface GameOverModalProps {
  state: GameState;
  onRestart: () => void;
}

const PLAYER_COLORS_HEX: Record<PlayerColor, string> = {
  RED: '#dc2626',
  PURPLE: '#9333ea',
  YELLOW: '#eab308',
  TEAL: '#14b8a6'
};

export const GameOverModal: React.FC<GameOverModalProps> = ({ state, onRestart }) => {
  const winner = state.winner ? state.players[state.winner] : null;

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 max-w-md w-full rounded-3xl p-6 text-center shadow-2xl flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-3xl text-amber-400 shadow-inner">
          <Trophy size={32} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-zinc-100">Industrial Triumph!</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Winner:{' '}
            <span className="text-amber-400 font-bold text-base">
              {winner?.name || 'Player'}
            </span>
          </p>
        </div>

        {/* Scores Table */}
        <div className="w-full bg-zinc-950 rounded-2xl p-4 border border-zinc-800 flex flex-col gap-2">
          {Object.values(state.players)
            .sort((a, b) => b.victoryPoints - a.victoryPoints)
            .map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/60 border border-zinc-800/80"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-zinc-500 text-xs">#{idx + 1}</span>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PLAYER_COLORS_HEX[p.color] }}
                  />
                  <span className="font-semibold text-sm text-zinc-200">{p.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 font-mono">£{p.money}</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">
                    {p.victoryPoints} VP
                  </span>
                </div>
              </div>
            ))}
        </div>

        <button
          onClick={onRestart}
          className="w-full py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition active:scale-95"
        >
          <RotateCcw size={16} /> Start New Game
        </button>
      </div>
    </div>
  );
};
