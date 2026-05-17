import type { GameState, GamePhase, Player } from './types';
import { createDeck } from './deck';
import { evaluateHand, compareHands } from './evaluator';

const SMALL_BLIND = 10;
const BIG_BLIND = 20;
const STARTING_CHIPS = 1000;

export function createInitialState(): GameState {
  const deck = createDeck();
  const players: [Player, Player] = [
    { name: 'You', chips: STARTING_CHIPS, hand: [], currentBet: 0, folded: false, isAllIn: false, isDealer: true },
    { name: 'AI', chips: STARTING_CHIPS, hand: [], currentBet: 0, folded: false, isAllIn: false, isDealer: false },
  ];
  return {
    players,
    communityCards: [],
    deck,
    pot: 0,
    phase: 'preflop',
    currentPlayerIndex: 0,
    minBet: BIG_BLIND,
    lastRaise: BIG_BLIND,
    winner: null,
    winnerHand: null,
    message: '',
    smallBlind: SMALL_BLIND,
    bigBlind: BIG_BLIND,
  };
}

export function startNewHand(state: GameState): GameState {
  const deck = createDeck();
  const dealerIdx = state.players[0].isDealer ? 1 : 0;
  const players: [Player, Player] = [
    { ...state.players[0], hand: [], currentBet: 0, folded: false, isAllIn: false, isDealer: dealerIdx === 0 },
    { ...state.players[1], hand: [], currentBet: 0, folded: false, isAllIn: false, isDealer: dealerIdx === 1 },
  ];

  // Deal cards
  players[0].hand = [deck.pop()!, deck.pop()!];
  players[1].hand = [deck.pop()!, deck.pop()!];

  // Post blinds: dealer posts small blind, other posts big blind
  const sbIdx = dealerIdx;
  const bbIdx = 1 - dealerIdx;
  const sb = Math.min(SMALL_BLIND, players[sbIdx].chips);
  const bb = Math.min(BIG_BLIND, players[bbIdx].chips);
  players[sbIdx].chips -= sb;
  players[sbIdx].currentBet = sb;
  players[bbIdx].chips -= bb;
  players[bbIdx].currentBet = bb;

  if (players[sbIdx].chips === 0) players[sbIdx].isAllIn = true;
  if (players[bbIdx].chips === 0) players[bbIdx].isAllIn = true;

  return {
    players,
    communityCards: [],
    deck,
    pot: sb + bb,
    phase: 'preflop' as GamePhase,
    currentPlayerIndex: sbIdx, // dealer/SB acts first preflop
    minBet: BIG_BLIND,
    lastRaise: BIG_BLIND,
    winner: null,
    winnerHand: null,
    message: `Blinds posted. Your turn.`,
    smallBlind: SMALL_BLIND,
    bigBlind: BIG_BLIND,
  };
}

export function advancePhase(state: GameState): GameState {
  const newState = { ...state };
  const deck = [...state.deck];
  let communityCards = [...state.communityCards];

  newState.players = [{ ...state.players[0], currentBet: 0 }, { ...state.players[1], currentBet: 0 }];
  newState.lastRaise = BIG_BLIND;
  newState.minBet = BIG_BLIND;

  switch (state.phase) {
    case 'preflop':
      deck.pop(); // burn
      communityCards = [deck.pop()!, deck.pop()!, deck.pop()!];
      newState.phase = 'flop';
      newState.message = 'Flop dealt.';
      break;
    case 'flop':
      deck.pop(); // burn
      communityCards.push(deck.pop()!);
      newState.phase = 'turn';
      newState.message = 'Turn dealt.';
      break;
    case 'turn':
      deck.pop(); // burn
      communityCards.push(deck.pop()!);
      newState.phase = 'river';
      newState.message = 'River dealt.';
      break;
    case 'river':
      newState.phase = 'showdown';
      return resolveShowdown({ ...newState, deck, communityCards });
  }

  newState.deck = deck;
  newState.communityCards = communityCards;
  // Non-dealer acts first post-flop
  const dealerIdx = newState.players[0].isDealer ? 0 : 1;
  newState.currentPlayerIndex = 1 - dealerIdx;
  return newState;
}

function resolveShowdown(state: GameState): GameState {
  const p0Cards = [...state.players[0].hand, ...state.communityCards];
  const p1Cards = [...state.players[1].hand, ...state.communityCards];
  const h0 = evaluateHand(p0Cards);
  const h1 = evaluateHand(p1Cards);
  const cmp = compareHands(h0, h1);

  let winner: string;
  let winnerHand: string;
  if (cmp > 0) {
    winner = state.players[0].name;
    winnerHand = h0.rankName;
    state.players[0].chips += state.pot;
  } else if (cmp < 0) {
    winner = state.players[1].name;
    winnerHand = h1.rankName;
    state.players[1].chips += state.pot;
  } else {
    winner = 'Tie';
    winnerHand = h0.rankName;
    state.players[0].chips += Math.floor(state.pot / 2);
    state.players[1].chips += Math.ceil(state.pot / 2);
  }

  return {
    ...state,
    phase: 'showdown',
    winner,
    winnerHand,
    pot: 0,
    message: winner === 'Tie' ? `Tie! Both have ${winnerHand}` : `${winner} wins with ${winnerHand}!`,
  };
}

export function playerFold(state: GameState): GameState {
  const current = state.currentPlayerIndex;
  const other = 1 - current;
  const players: [Player, Player] = [...state.players] as [Player, Player];
  players[current] = { ...players[current], folded: true };
  players[other] = { ...players[other], chips: players[other].chips + state.pot };

  return {
    ...state,
    players,
    pot: 0,
    phase: 'ended',
    winner: players[other].name,
    winnerHand: 'Fold',
    message: `${players[current].name} folded. ${players[other].name} wins!`,
  };
}

export function playerCheck(state: GameState): GameState {
  return {
    ...state,
    currentPlayerIndex: 1 - state.currentPlayerIndex,
    message: `${state.players[state.currentPlayerIndex].name} checks.`,
  };
}

export function playerBet(state: GameState, amount: number): GameState {
  const current = state.currentPlayerIndex;
  const players: [Player, Player] = [...state.players] as [Player, Player];
  const actualBet = Math.min(amount, players[current].chips);
  players[current] = {
    ...players[current],
    chips: players[current].chips - actualBet,
    currentBet: players[current].currentBet + actualBet,
    isAllIn: players[current].chips - actualBet === 0,
  };

  return {
    ...state,
    players,
    pot: state.pot + actualBet,
    currentPlayerIndex: 1 - current,
    minBet: actualBet,
    lastRaise: actualBet,
    message: `${players[current].name} bets ${actualBet}.`,
  };
}

export function playerCall(state: GameState): GameState {
  const current = state.currentPlayerIndex;
  const other = 1 - current;
  const players: [Player, Player] = [...state.players] as [Player, Player];
  const toCall = Math.min(
    players[other].currentBet - players[current].currentBet,
    players[current].chips
  );
  players[current] = {
    ...players[current],
    chips: players[current].chips - toCall,
    currentBet: players[current].currentBet + toCall,
    isAllIn: players[current].chips - toCall === 0,
  };

  return {
    ...state,
    players,
    pot: state.pot + toCall,
    currentPlayerIndex: 1 - current,
    message: `${players[current].name} calls ${toCall}.`,
  };
}

export function playerAllIn(state: GameState): GameState {
  const current = state.currentPlayerIndex;
  const players: [Player, Player] = [...state.players] as [Player, Player];
  const allInAmount = players[current].chips;
  players[current] = {
    ...players[current],
    chips: 0,
    currentBet: players[current].currentBet + allInAmount,
    isAllIn: true,
  };

  return {
    ...state,
    players,
    pot: state.pot + allInAmount,
    currentPlayerIndex: 1 - current,
    minBet: allInAmount,
    message: `${players[current].name} goes ALL IN with ${allInAmount}!`,
  };
}
