import React, { useState } from 'react';
import { Bot, Users, Play, ShieldAlert } from 'lucide-react';

interface ModeSelectModalProps {
  onStartGame: (mode: 'SOLO' | 'HOTSEAT', playerCount: number) => void;
}

export const ModeSelectModal: React.FC<ModeSelectModalProps> = ({ onStartGame }) => {
  const [mode, setMode] = useState<'SOLO' | 'HOTSEAT'>('SOLO');
  const [playerCount, setPlayerCount] = useState<number>(2);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 max-w-md w-full rounded-3xl p-6 shadow-2xl flex flex-col gap-6">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-amber-500/20 border border-amber-400 text-3xl mb-3 shadow-inner">
            🏭
          </div>
          <h2 className="text-2xl font-serif font-black tracking-wider text-zinc-100">
            BRASS: BIRMINGHAM
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Choose how you would like to play
          </p>
        </div>

        {/* Mode Options */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setMode('SOLO')}
            className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition-all ${
              mode === 'SOLO'
                ? 'border-amber-400 bg-amber-950/40 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
                : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
            }`}
          >
            <div className="p-2.5 w-fit rounded-xl bg-amber-500/20 text-amber-400">
              <Bot size={24} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-zinc-100">Solo vs Bot</h4>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Challenge an autonomous AI opponent
              </p>
            </div>
          </button>

          <button
            onClick={() => setMode('HOTSEAT')}
            className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition-all ${
              mode === 'HOTSEAT'
                ? 'border-amber-400 bg-amber-950/40 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
                : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
            }`}
          >
            <div className="p-2.5 w-fit rounded-xl bg-blue-500/20 text-blue-400">
              <Users size={24} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-zinc-100">Local Hotseat</h4>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Pass & play with friends on one device
              </p>
            </div>
          </button>
        </div>

        {/* Player Count Selection (for Hotseat) */}
        {mode === 'HOTSEAT' && (
          <div className="flex flex-col gap-2 bg-zinc-950 p-3 rounded-2xl border border-zinc-800">
            <span className="text-xs text-zinc-400 font-semibold">Number of Players:</span>
            <div className="grid grid-cols-3 gap-2">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  onClick={() => setPlayerCount(count)}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${
                    playerCount === count
                      ? 'border-amber-400 bg-amber-500 text-zinc-950'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white'
                  }`}
                >
                  {count} Players
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => onStartGame(mode, mode === 'SOLO' ? 2 : playerCount)}
          className="w-full py-3.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition active:scale-95"
        >
          <Play size={18} /> Launch Game
        </button>
      </div>
    </div>
  );
};
