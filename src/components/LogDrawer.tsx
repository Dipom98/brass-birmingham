import React from 'react';
import { GameLogEntry, PlayerColor } from '../types/game';
import { X, ScrollText } from 'lucide-react';

interface LogDrawerProps {
  logs: GameLogEntry[];
  playerColors: Record<string, PlayerColor>;
  onClose: () => void;
}

const PLAYER_COLORS_HEX: Record<PlayerColor, string> = {
  RED: '#dc2626',
  PURPLE: '#9333ea',
  YELLOW: '#eab308',
  TEAL: '#14b8a6'
};

export const LogDrawer: React.FC<LogDrawerProps> = ({ logs, playerColors, onClose }) => {
  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-zinc-950/95 backdrop-blur-md border-l border-zinc-800 shadow-2xl flex flex-col">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-100 font-bold text-sm">
          <ScrollText size={18} className="text-amber-400" />
          <span>Game Chronicle</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {logs.map((entry) => {
          const pColor = playerColors[entry.playerId] ? PLAYER_COLORS_HEX[playerColors[entry.playerId]] : '#71717a';

          return (
            <div
              key={entry.id}
              className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-2.5 text-xs flex flex-col gap-1 shadow-sm"
            >
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pColor }} />
                  <span className="uppercase font-bold tracking-wider">{entry.type}</span>
                </span>
                <span>{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              </div>
              <p className="text-zinc-200 leading-snug">{entry.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
