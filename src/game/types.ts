export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  suit: Suit;
  rank: Rank;
}

export type GamePhase = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'ended';
export type PlayerAction = 'check' | 'bet' | 'call' | 'fold' | 'allin' | 'raise';

export interface Player {
  name: string;
  chips: number;
  hand: Card[];
  currentBet: number;
  folded: boolean;
  isAllIn: boolean;
  isDealer: boolean;
}

export const HandRank = {
  HighCard: 0,
  OnePair: 1,
  TwoPair: 2,
  ThreeOfAKind: 3,
  Straight: 4,
  Flush: 5,
  FullHouse: 6,
  FourOfAKind: 7,
  StraightFlush: 8,
  RoyalFlush: 9,
} as const;

export type HandRank = (typeof HandRank)[keyof typeof HandRank];

export interface HandResult {
  rank: HandRank;
  rankName: string;
  highCards: number[];
}

export interface GameState {
  players: [Player, Player];
  communityCards: Card[];
  deck: Card[];
  pot: number;
  phase: GamePhase;
  currentPlayerIndex: number;
  minBet: number;
  lastRaise: number;
  winner: string | null;
  winnerHand: string | null;
  message: string;
  smallBlind: number;
  bigBlind: number;
}
