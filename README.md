# Texas Hold'em Poker Game

A browser-based Texas Hold'em poker game built with React, TypeScript, Vite, and Tailwind CSS. Play against an AI opponent with complete poker rules.

## Features

- Player vs AI with basic decision-making logic
- Complete Texas Hold'em flow: Preflop, Flop, Turn, River, Showdown
- Player actions: Check, Bet, Call, Fold, All In
- Full hand evaluation supporting all poker hands:
  - Royal Flush, Straight Flush, Four of a Kind
  - Full House, Flush, Straight
  - Three of a Kind, Two Pair, One Pair, High Card
- Chip tracking, pot management, and blinds
- Restart after each hand

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Build

```bash
npm run build
```

## Game Rules

1. Each player receives 2 hole cards
2. Dealer posts small blind (10), other posts big blind (20)
3. Betting rounds: Preflop -> Flop (3 cards) -> Turn (1 card) -> River (1 card)
4. Best 5-card hand from 7 available cards wins
5. Starting chips: 1000 each
