import type { GameState } from './types';
import { evaluateHand } from './evaluator';
import { playerFold, playerCheck, playerBet, playerCall, playerAllIn } from './gameState';

export function aiDecision(state: GameState): GameState {
  const aiIdx = 1;
  const ai = state.players[aiIdx];
  const playerBetAmount = state.players[0].currentBet;
  const toCall = playerBetAmount - ai.currentBet;

  const handStrength = getHandStrength(state);
  const random = Math.random();

  // AI is all-in already
  if (ai.isAllIn) return state;

  // Strong hand
  if (handStrength > 0.7) {
    if (random < 0.4) {
      return playerAllIn(state);
    }
    const raiseAmount = Math.min(state.pot, ai.chips);
    if (raiseAmount > 0) {
      return playerBet(state, raiseAmount);
    }
    if (toCall > 0) return playerCall(state);
    return playerCheck(state);
  }

  // Medium hand
  if (handStrength > 0.4) {
    if (toCall > 0) {
      if (toCall > ai.chips * 0.5) {
        return random < 0.3 ? playerCall(state) : playerFold(state);
      }
      return playerCall(state);
    }
    if (random < 0.4) {
      const betAmount = Math.min(state.bigBlind * 2, ai.chips);
      return playerBet(state, betAmount);
    }
    return playerCheck(state);
  }

  // Weak hand
  if (toCall > 0) {
    if (toCall <= state.bigBlind && random < 0.4) {
      return playerCall(state);
    }
    return playerFold(state);
  }
  if (random < 0.2) {
    const bluffAmount = Math.min(state.bigBlind * 2, ai.chips);
    return playerBet(state, bluffAmount);
  }
  return playerCheck(state);
}

function getHandStrength(state: GameState): number {
  const ai = state.players[1];
  const allCards = [...ai.hand, ...state.communityCards];

  if (state.communityCards.length === 0) {
    return getPreflopStrength(ai.hand[0].rank, ai.hand[1].rank, ai.hand[0].suit === ai.hand[1].suit);
  }

  const result = evaluateHand(allCards);
  // Normalize hand rank to 0-1 scale
  return Math.min(1, (result.rank + 1) / 6);
}

function getPreflopStrength(r1: number, r2: number, suited: boolean): number {
  const high = Math.max(r1, r2);
  const low = Math.min(r1, r2);
  let strength = (high + low) / 28;

  if (r1 === r2) strength += 0.3; // Pocket pair
  if (suited) strength += 0.05;
  if (high - low <= 2) strength += 0.05; // Connectors

  return Math.min(1, strength);
}
