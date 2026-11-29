import React from 'react';
import { PlayerState } from '../types/game';

interface PassPlayModalProps {
  nextPlayer: PlayerState;
  onConfirmReady: () => void;
}

export const PassPlayModal: React.FC<PassPlayModalProps> = ({
  nextPlayer,
  onConfirmReady
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 max-w-sm w-full rounded-3xl p-6 text-center shadow-2xl flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-inner animate-bounce">
          🤝
        </div>

        <div>
          <h3 className="text-xl font-bold text-zinc-100">Pass the Device</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Hand over to <span className="text-amber-400 font-bold">{nextPlayer.name}</span>.
          </p>
          <p className="text-xs text-zinc-500 mt-2">
            Your card hand is hidden to keep strategy secret.
          </p>
        </div>

        <button
          onClick={onConfirmReady}
          className="w-full py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm shadow-xl shadow-amber-500/25 transition active:scale-95"
        >
          I'm Ready &mdash; Show My Hand
        </button>
      </div>
    </div>
  );
};
