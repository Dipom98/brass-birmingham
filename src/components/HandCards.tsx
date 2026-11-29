import React from 'react';
import { Card } from '../types/game';

interface HandCardsProps {
  cards: Card[];
  selectedCardIds: string[];
  onToggleCard: (cardId: string) => void;
  isMultiSelect?: boolean;
}

export const HandCards: React.FC<HandCardsProps> = ({
  cards,
  selectedCardIds,
  onToggleCard,
  isMultiSelect = false
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2 px-3 no-scrollbar">
      {cards.map((card) => {
        const isSelected = selectedCardIds.includes(card.id);

        let borderClass = 'border-zinc-700 bg-zinc-900/90 text-zinc-200';
        let badgeColor = 'bg-zinc-800 text-zinc-300';

        if (card.type === 'WILD_LOCATION' || card.type === 'WILD_INDUSTRY') {
          borderClass = 'border-amber-500 bg-gradient-to-b from-amber-950/60 to-zinc-900 text-amber-200';
          badgeColor = 'bg-amber-600 text-black font-bold';
        } else if (card.type === 'LOCATION') {
          borderClass = 'border-blue-700/80 bg-zinc-900 text-blue-100';
          badgeColor = 'bg-blue-900 text-blue-200';
        } else if (card.type === 'INDUSTRY') {
          borderClass = 'border-emerald-700/80 bg-zinc-900 text-emerald-100';
          badgeColor = 'bg-emerald-900 text-emerald-200';
        }

        return (
          <button
            key={card.id}
            onClick={() => onToggleCard(card.id)}
            className={`shrink-0 w-28 md:w-32 h-36 rounded-xl border-2 p-2.5 flex flex-col justify-between text-left transition-all duration-150 shadow-md ${
              isSelected
                ? 'ring-4 ring-amber-400 -translate-y-2 shadow-amber-500/20'
                : 'hover:-translate-y-1 hover:border-zinc-500'
            } ${borderClass}`}
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ${badgeColor}`}>
                  {card.type === 'WILD_LOCATION' || card.type === 'WILD_INDUSTRY'
                    ? 'Wild'
                    : card.type === 'LOCATION'
                    ? 'Town'
                    : 'Industry'}
                </span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}
              </div>
              <h4 className="font-bold text-xs md:text-sm leading-snug line-clamp-2">
                {card.name}
              </h4>
            </div>

            <div className="text-[11px] text-zinc-400 flex items-center justify-between border-t border-zinc-800 pt-1.5 mt-1">
              <span>{card.type === 'LOCATION' ? '📍 Map' : card.type === 'INDUSTRY' ? '🏭 Sector' : '✨ Any'}</span>
              <span className="font-mono text-[9px] text-zinc-500">Brass</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
