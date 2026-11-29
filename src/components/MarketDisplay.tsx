import React from 'react';
import { GameMarket } from '../types/game';
import { getCoalPrice, getIronPrice, COAL_PRICE_TRACK, IRON_PRICE_TRACK } from '../engine/marketEngine';

interface MarketDisplayProps {
  market: GameMarket;
}

export const MarketDisplay: React.FC<MarketDisplayProps> = ({ market }) => {
  const currentCoalPrice = getCoalPrice(market.coal);
  const currentIronPrice = getIronPrice(market.iron);

  return (
    <div className="bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-xl p-3 shadow-xl flex items-center gap-4">
      {/* Coal Market */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-700 flex items-center justify-center text-lg shadow-inner">
          ⛏️
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-zinc-300">Coal</span>
            <span className="bg-zinc-800 text-amber-400 font-mono font-bold text-xs px-1.5 py-0.5 rounded">
              £{currentCoalPrice}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className={`w-1.5 h-3 rounded-xs ${
                  i < market.coal ? 'bg-zinc-400' : 'bg-zinc-800 border border-zinc-700'
                }`}
              />
            ))}
            <span className="text-[10px] text-zinc-500 font-mono ml-1">{market.coal}</span>
          </div>
        </div>
      </div>

      <div className="w-px h-8 bg-zinc-800" />

      {/* Iron Market */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-orange-950/60 border border-orange-800/80 flex items-center justify-center text-lg shadow-inner">
          🔩
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-zinc-300">Iron</span>
            <span className="bg-zinc-800 text-amber-400 font-mono font-bold text-xs px-1.5 py-0.5 rounded">
              £{currentIronPrice}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className={`w-1.5 h-3 rounded-xs ${
                  i < market.iron ? 'bg-orange-500' : 'bg-zinc-800 border border-zinc-700'
                }`}
              />
            ))}
            <span className="text-[10px] text-zinc-500 font-mono ml-1">{market.iron}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
