import React from 'react';
import { IndustryType, PlayerState } from '../types/game';

interface PlayerMatProps {
  player: PlayerState;
  onSelectIndustryToBuild?: (type: IndustryType) => void;
  selectedIndustry?: IndustryType | null;
}

const INDUSTRY_METADATA: Record<IndustryType, { label: string; icon: string }> = {
  COAL_MINE: { label: 'Coal Mine', icon: '⛏️' },
  IRON_WORKS: { label: 'Iron Works', icon: '🔩' },
  COTTON_MILL: { label: 'Cotton Mill', icon: '🧵' },
  POTTERY: { label: 'Pottery', icon: '🏺' },
  BREWERY: { label: 'Brewery', icon: '🍺' },
  MANUFACTURED_GOODS: { label: 'Goods', icon: '📦' }
};

export const PlayerMat: React.FC<PlayerMatProps> = ({
  player,
  onSelectIndustryToBuild,
  selectedIndustry
}) => {
  return (
    <div className="bg-zinc-900/95 backdrop-blur border border-zinc-800 rounded-2xl p-3 shadow-2xl flex flex-col gap-2.5 max-w-full">
      {/* Mat Header: Player Stats */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-full border border-white/50"
            style={{
              backgroundColor:
                player.color === 'RED'
                  ? '#dc2626'
                  : player.color === 'PURPLE'
                  ? '#9333ea'
                  : player.color === 'YELLOW'
                  ? '#eab308'
                  : '#14b8a6'
            }}
          />
          <span className="font-bold text-sm text-zinc-100">{player.name}'s Mat</span>
          {player.isBot && (
            <span className="bg-zinc-800 text-zinc-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
              BOT
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800">
            <span className="text-amber-400 font-bold">£{player.money}</span>
          </div>
          <div className="flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800">
            <span className="text-zinc-400">Income:</span>
            <span className={`font-bold ${player.incomeLevel >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {player.incomeLevel >= 0 ? '+' : ''}
              {player.incomeLevel}
            </span>
          </div>
          <div className="flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800">
            <span className="text-zinc-400">VP:</span>
            <span className="text-amber-400 font-bold">{player.victoryPoints}</span>
          </div>
        </div>
      </div>

      {/* Industry Tiles Tracks */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {(Object.keys(player.mats) as IndustryType[]).map((type) => {
          const tiles = player.mats[type];
          const nextTile = tiles[0];
          const isSelected = selectedIndustry === type;

          return (
            <div
              key={type}
              onClick={() => onSelectIndustryToBuild && nextTile && onSelectIndustryToBuild(type)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-amber-950/40 shadow-md shadow-amber-500/20'
                  : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-600'
              } ${!nextTile ? 'opacity-40 pointer-events-none' : ''}`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-zinc-200 truncate flex items-center gap-1">
                  <span>{INDUSTRY_METADATA[type].icon}</span>
                  <span className="hidden sm:inline text-[11px]">{INDUSTRY_METADATA[type].label}</span>
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  {tiles.length} left
                </span>
              </div>

              {nextTile ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-1.5 flex flex-col gap-1 text-[10px]">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-amber-400">Lvl {nextTile.level}</span>
                    <span className="text-zinc-300">£{nextTile.costMoney}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                    {nextTile.costCoal > 0 && <span>⛏️{nextTile.costCoal}</span>}
                    {nextTile.costIron > 0 && <span>🔩{nextTile.costIron}</span>}
                    {nextTile.beerToSell > 0 && <span>🍺{nextTile.beerToSell}</span>}
                  </div>

                  <div className="flex items-center justify-between text-zinc-400 border-t border-zinc-800/80 pt-0.5 mt-0.5">
                    <span>+{nextTile.incomeBonus} Inc</span>
                    <span className="text-amber-400">{nextTile.vp} VP</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2 text-[10px] text-zinc-600 italic">Depleted</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
