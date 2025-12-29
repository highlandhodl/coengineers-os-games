# CoEngineers Games - Claude Context

This is a retro arcade game collection built with React, TypeScript, and Phaser 3. Users can play the existing games and build their own using the SpecKit workflow.

## Tech Stack

- TypeScript 5.6 + React 18.3
- Phaser 3.90 (game engine)
- Vite 6.0 (build tool)
- Tailwind CSS 3.4
- Vitest + Playwright (testing)

## Quick Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server (localhost:5173)
npm run build      # Build for production
npm test           # Run unit tests
npm run test:e2e   # Run E2E tests
```

## Project Structure

- `src/components/` - React wrappers for each game
- `src/games/` - Phaser game logic (scenes, configs)
- `src/hooks/` - Shared React hooks
- `src/data/games.ts` - Game registry
- `assets/` - Sprites, audio, backgrounds
- `tests/` - Unit, integration, and E2E tests

## Building New Games

Users follow the SpecKit workflow:

1. `/speckit.specify` - Describe the game idea
2. `/speckit.plan I am building with TypeScript, React, and Phaser 3` - Plan implementation
3. `/speckit.tasks` - Generate task list
4. `/speckit.implement` - Build the game

Each new game needs:
- A React component in `src/components/`
- Phaser scenes in `src/games/[game-name]/`
- Registration in `src/data/games.ts`
- A route in `src/App.tsx`

## Testing

```bash
npm test -- tests/unit/hodl-platformer/  # Specific game tests
npm test -- tests/unit/hodl-snake/
npm test -- tests/unit/fud-invaders/
```

Test mocks are in `tests/mocks/phaser-mocks.ts`.
