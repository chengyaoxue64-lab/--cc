import type { Card as CardType } from '../game/types';
import { rankToString, suitToSymbol } from '../game/deck';

interface Props {
  card: CardType;
  hidden?: boolean;
}

export function CardComponent({ card, hidden }: Props) {
  if (hidden) {
    return (
      <div className="w-16 h-24 rounded-lg bg-blue-800 border-2 border-blue-600 flex items-center justify-center shadow-lg">
        <span className="text-2xl text-blue-400">?</span>
      </div>
    );
  }

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? 'text-red-500' : 'text-gray-900';

  return (
    <div className={`w-16 h-24 rounded-lg bg-white border-2 border-gray-300 flex flex-col items-center justify-center shadow-lg ${color}`}>
      <span className="text-lg font-bold">{rankToString(card.rank)}</span>
      <span className="text-2xl">{suitToSymbol(card.suit)}</span>
    </div>
  );
}
