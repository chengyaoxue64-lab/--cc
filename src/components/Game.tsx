import { useState, useCallback, useEffect } from 'react';
import type { GameState } from '../game/types';
import { startNewHand, advancePhase, playerFold, playerCheck, playerBet, playerCall, playerAllIn } from '../game/gameState';
import { createInitialState } from '../game/gameState';
import { aiDecision } from '../game/ai';
import { CardComponent } from './CardComponent';

export function Game() {
  const [state, setState] = useState<GameState>(() => startNewHand(createInitialState()));
  const [betAmount, setBetAmount] = useState(20);

  const isPlayerTurn = state.currentPlayerIndex === 0;
  const isGameOver = state.phase === 'showdown' || state.phase === 'ended';
  const canCheck = state.players[1].currentBet <= state.players[0].currentBet;
  const toCall = state.players[1].currentBet - state.players[0].currentBet;

  const handleAiTurn = useCallback((currentState: GameState) => {
    if (currentState.phase === 'showdown' || currentState.phase === 'ended') return;
    if (currentState.currentPlayerIndex !== 1) return;
    if (currentState.players[1].folded || currentState.players[1].isAllIn) return;

    setTimeout(() => {
      setState(prev => {
        if (prev.currentPlayerIndex !== 1) return prev;
        const afterAi = aiDecision(prev);
        return afterAi;
      });
    }, 800);
  }, []);

  useEffect(() => {
    if (!isPlayerTurn && !isGameOver) {
      handleAiTurn(state);
    }
  }, [state, isPlayerTurn, isGameOver, handleAiTurn]);

  // Check if betting round is complete and advance phase
  useEffect(() => {
    if (isGameOver) return;
    const p0 = state.players[0];
    const p1 = state.players[1];
    if (p0.folded || p1.folded) return;

    const bothActed = p0.currentBet === p1.currentBet && state.message !== '' && !state.message.includes('Blinds');
    const bothAllIn = p0.isAllIn && p1.isAllIn;
    const oneAllInCalled = (p0.isAllIn || p1.isAllIn) && p0.currentBet === p1.currentBet && state.message.includes('calls');

    if ((bothActed && isPlayerTurn && state.message.includes('calls')) || bothAllIn || oneAllInCalled) {
      setTimeout(() => {
        setState(prev => advancePhase(prev));
      }, 600);
    }
  }, [state, isGameOver, isPlayerTurn]);

  const handleCheck = () => {
    const afterCheck = playerCheck(state);
    if (afterCheck.players[1].currentBet === afterCheck.players[0].currentBet) {
      const advanced = advancePhase(afterCheck);
      setState(advanced);
    } else {
      setState(afterCheck);
    }
  };

  const handleBet = () => {
    const newState = playerBet(state, betAmount);
    setState(newState);
  };

  const handleCall = () => {
    const afterCall = playerCall(state);
    const advanced = advancePhase(afterCall);
    setState(advanced);
  };

  const handleFold = () => setState(playerFold(state));
  const handleAllIn = () => setState(playerAllIn(state));
  const handleNewHand = () => setState(startNewHand(state));

  const phaseLabel = {
    preflop: 'Pre-Flop', flop: 'Flop', turn: 'Turn',
    river: 'River', showdown: 'Showdown', ended: 'Game Over',
  }[state.phase];

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-950 text-white p-4 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">Texas Hold'em Poker</h1>

      <div className="bg-green-800 rounded-xl p-6 w-full max-w-2xl shadow-2xl border border-green-700">
        {/* Status bar */}
        <div className="flex justify-between items-center mb-4 text-sm">
          <span className="bg-yellow-600 px-3 py-1 rounded">{phaseLabel}</span>
          <span className="bg-orange-600 px-3 py-1 rounded">Pot: ${state.pot}</span>
        </div>

        {/* AI section */}
        <div className="mb-6 text-center">
          <div className="text-lg font-semibold mb-2">AI - Chips: ${state.players[1].chips}</div>
          <div className="flex justify-center gap-2">
            {state.players[1].hand.map((card, i) => (
              <CardComponent key={i} card={card} hidden={!isGameOver} />
            ))}
          </div>
        </div>

        {/* Community cards */}
        <div className="my-6 text-center">
          <div className="text-sm text-green-300 mb-2">Community Cards</div>
          <div className="flex justify-center gap-2 min-h-[96px]">
            {state.communityCards.map((card, i) => (
              <CardComponent key={i} card={card} />
            ))}
          </div>
        </div>

        {/* Player section */}
        <div className="mt-6 text-center">
          <div className="flex justify-center gap-2 mb-2">
            {state.players[0].hand.map((card, i) => (
              <CardComponent key={i} card={card} />
            ))}
          </div>
          <div className="text-lg font-semibold">You - Chips: ${state.players[0].chips}</div>
        </div>

        {/* Message */}
        <div className="text-center my-4 text-yellow-300 font-medium h-6">{state.message}</div>
      </div>
      {/* Actions */}
      {!isGameOver && isPlayerTurn && (
        <div className="mt-4 flex flex-wrap gap-2 justify-center items-center">
          {canCheck && (
            <button onClick={handleCheck} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold">Check</button>
          )}
          {!canCheck && (
            <button onClick={handleCall} className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-semibold">Call ${toCall}</button>
          )}
          <div className="flex items-center gap-1">
            <input type="number" value={betAmount} onChange={e => setBetAmount(Math.max(state.bigBlind, Number(e.target.value)))}
              className="w-20 px-2 py-2 rounded bg-gray-800 text-white border border-gray-600" min={state.bigBlind} max={state.players[0].chips} />
            <button onClick={handleBet} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded font-semibold">Bet</button>
          </div>
          <button onClick={handleAllIn} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-semibold">All In</button>
          <button onClick={handleFold} className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded font-semibold">Fold</button>
        </div>
      )}
      {isGameOver && (
        <div className="mt-4 text-center">
          <button onClick={handleNewHand} className="bg-yellow-600 hover:bg-yellow-700 px-6 py-3 rounded-lg text-xl font-bold">New Hand</button>
        </div>
      )}
    </div>
  );
}
