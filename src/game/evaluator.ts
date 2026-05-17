import type { Card, HandResult } from './types';
import { HandRank } from './types';

export function evaluateHand(cards: Card[]): HandResult {
  const combos = getCombinations(cards, 5);
  let best: HandResult = { rank: HandRank.HighCard, rankName: 'High Card', highCards: [0] };

  for (const combo of combos) {
    const result = evaluate5Cards(combo);
    if (compareHands(result, best) > 0) {
      best = result;
    }
  }
  return best;
}

function getCombinations(cards: Card[], k: number): Card[][] {
  const results: Card[][] = [];
  function combine(start: number, current: Card[]) {
    if (current.length === k) {
      results.push([...current]);
      return;
    }
    for (let i = start; i < cards.length; i++) {
      current.push(cards[i]);
      combine(i + 1, current);
      current.pop();
    }
  }
  combine(0, []);
  return results;
}

function evaluate5Cards(cards: Card[]): HandResult {
  const ranks = cards.map(c => c.rank).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);
  const isStraight = checkStraight(ranks);
  const counts = getRankCounts(ranks);

  if (isFlush && isStraight) {
    const high = getStraightHigh(ranks);
    if (high === 14) return { rank: HandRank.RoyalFlush, rankName: 'Royal Flush', highCards: [14] };
    return { rank: HandRank.StraightFlush, rankName: 'Straight Flush', highCards: [high] };
  }
  if (counts[0][1] === 4) {
    return { rank: HandRank.FourOfAKind, rankName: 'Four of a Kind', highCards: [counts[0][0], counts[1][0]] };
  }
  if (counts[0][1] === 3 && counts[1][1] === 2) {
    return { rank: HandRank.FullHouse, rankName: 'Full House', highCards: [counts[0][0], counts[1][0]] };
  }
  if (isFlush) {
    return { rank: HandRank.Flush, rankName: 'Flush', highCards: ranks };
  }
  if (isStraight) {
    return { rank: HandRank.Straight, rankName: 'Straight', highCards: [getStraightHigh(ranks)] };
  }
  if (counts[0][1] === 3) {
    return { rank: HandRank.ThreeOfAKind, rankName: 'Three of a Kind', highCards: [counts[0][0], counts[1][0], counts[2][0]] };
  }
  if (counts[0][1] === 2 && counts[1][1] === 2) {
    const kicker = counts[2][0];
    return { rank: HandRank.TwoPair, rankName: 'Two Pair', highCards: [counts[0][0], counts[1][0], kicker] };
  }
  if (counts[0][1] === 2) {
    return { rank: HandRank.OnePair, rankName: 'One Pair', highCards: [counts[0][0], counts[1][0], counts[2][0], counts[3][0]] };
  }
  return { rank: HandRank.HighCard, rankName: 'High Card', highCards: ranks };
}

function checkStraight(ranks: number[]): boolean {
  const sorted = [...ranks].sort((a, b) => b - a);
  if (sorted[0] - sorted[4] === 4 && new Set(sorted).size === 5) return true;
  // Ace-low straight (A-2-3-4-5)
  if (sorted[0] === 14 && sorted[1] === 5 && sorted[2] === 4 && sorted[3] === 3 && sorted[4] === 2) return true;
  return false;
}

function getStraightHigh(ranks: number[]): number {
  const sorted = [...ranks].sort((a, b) => b - a);
  if (sorted[0] === 14 && sorted[1] === 5) return 5;
  return sorted[0];
}

function getRankCounts(ranks: number[]): [number, number][] {
  const map = new Map<number, number>();
  for (const r of ranks) map.set(r, (map.get(r) || 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
}

export function compareHands(a: HandResult, b: HandResult): number {
  if (a.rank !== b.rank) return a.rank - b.rank;
  for (let i = 0; i < Math.min(a.highCards.length, b.highCards.length); i++) {
    if (a.highCards[i] !== b.highCards[i]) return a.highCards[i] - b.highCards[i];
  }
  return 0;
}
