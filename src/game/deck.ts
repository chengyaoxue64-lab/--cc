import type { Card, Suit, Rank } from './types';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return shuffle(deck);
}

export function shuffle(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function rankToString(rank: Rank): string {
  const names: Record<number, string> = {
    14: 'A', 13: 'K', 12: 'Q', 11: 'J', 10: '10',
  };
  return names[rank] || String(rank);
}

export function suitToSymbol(suit: Suit): string {
  const symbols: Record<Suit, string> = {
    hearts: '\u2665', diamonds: '\u2666',
    clubs: '\u2663', spades: '\u2660',
  };
  return symbols[suit];
}

export function cardToString(card: Card): string {
  return `${rankToString(card.rank)}${suitToSymbol(card.suit)}`;
}
