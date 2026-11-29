import React from 'react';
import { X, BookOpen } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 max-w-2xl w-full max-h-[85vh] rounded-3xl p-6 shadow-2xl flex flex-col gap-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400">
            <BookOpen size={20} />
            <h3 className="font-bold text-lg text-zinc-100">Brass: Birmingham Rules Guide</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto pr-2 space-y-4 text-xs md:text-sm text-zinc-300 leading-relaxed">
          <section>
            <h4 className="font-bold text-amber-400 mb-1">Overview & Eras</h4>
            <p>
              The game spans two eras: <strong>Canal Era (1770–1830)</strong> and <strong>Rail Era (1830–1870)</strong>.
              In Round 1 of Canal Era, each player takes 1 action. In all other rounds, players take 2 actions per turn.
              At the end of Canal Era, canal links and all Level 1 tiles are scored and removed from the board!
            </p>
          </section>

          <section>
            <h4 className="font-bold text-amber-400 mb-1">The 6 Core Actions</h4>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Build:</strong> Discard a card to build the lowest available tile from your mat into an empty slot. (Industry cards require building inside your network; Location cards allow building in that town).
              </li>
              <li>
                <strong>Network:</strong> Discard 1 card to build a Canal (£3) in Canal Era, or Rail (£5 + 1 Coal) in Rail Era.
              </li>
              <li>
                <strong>Develop:</strong> Discard 1 card. Spend 1 or 2 Iron to discard the lowest tiles of Cotton, Goods, or Pottery to unlock higher tiers.
              </li>
              <li>
                <strong>Sell:</strong> Discard 1 card. Deliver your unflipped Cotton, Pottery, or Manufactured Goods to a connected merchant port and consume required Beer.
              </li>
              <li>
                <strong>Loan:</strong> Discard 1 card to take £30 immediately from the Bank. Your income track drops by 3 steps.
              </li>
              <li>
                <strong>Scout:</strong> Discard 3 cards to gain 1 Wild Location card and 1 Wild Industry card.
              </li>
            </ul>
          </section>

          <section>
            <h4 className="font-bold text-amber-400 mb-1">Resource Consumption Rules</h4>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Coal (⛏️):</strong> Must be transported via connected canal/rail links from an unflipped coal mine or market port.
              </li>
              <li>
                <strong>Iron (🔩):</strong> Does not require a transport connection! Iron is taken from any iron works on the board, or bought from the iron market.
              </li>
              <li>
                <strong>Beer (🍺):</strong> You can consume your own beer from anywhere on the board for free. To use another player's brewery, it must be connected via links.
              </li>
            </ul>
          </section>

          <section>
            <h4 className="font-bold text-amber-400 mb-1">Income & Turn Order</h4>
            <p>
              Turn order each round is determined by who spent the least money during the round (the player with the lowest expenditure goes first!).
              At the end of each round, collect income equal to your income level.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
