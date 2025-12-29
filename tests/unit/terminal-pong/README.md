# Terminal Pong - Unit Test Suite

Comprehensive unit tests for the Terminal Pong game (Hodl vs The Terminal).

## Test Coverage Summary

**Total: 120 tests across 5 test files**

### Test Files

1. **game-state.test.ts** (26 tests)
   - Initial state values (phase, scores, power-ups, rally hits)
   - Score tracking (player and opponent)
   - Game end conditions (victory/defeat at winning score)
   - Rally hit counter
   - Phase transitions (ready → playing → paused → point_scored → victory/defeat)
   - Game time tracking
   - Power-up spawn timing

2. **ball-physics.test.ts** (20 tests)
   - Ball velocity initialization on serve
   - Ball speed increment on paddle hit
   - Maximum speed capping
   - Wall bounce (top/bottom) reversing Y velocity
   - Ball position clamping after wall bounce
   - Paddle collision angle calculation based on hit position
   - Ball movement and speed multiplier application

3. **ai.test.ts** (24 tests)
   - AI state initialization
   - Target prediction updates (toward/away from AI)
   - Wall bounce handling in prediction
   - AI movement toward target Y position
   - Error margin affecting accuracy
   - Miss chance causing intentional misses
   - Speed cap limiting AI movement
   - Prediction update timing

4. **powerups.test.ts** (23 tests)
   - Power-up spawn scheduling (10-15 second intervals)
   - Power-up collection activation
   - Speed boost effect (8 → 12 paddle speed)
   - Size increase effect (100 → 150 paddle height)
   - Slow ball effect (0.7 multiplier)
   - Power-up expiration after 5 seconds
   - Only one active power-up at a time
   - Power-up spawn positioning (center zone)

5. **input.test.ts** (27 tests)
   - Input state initialization
   - Keyboard up/down movement (arrow keys + WASD)
   - Touch input mode detection
   - Touch Y position tracking
   - Pause toggle on ESC key
   - Input mode switching (keyboard ↔ touch)
   - Paddle boundary clamping

## Configuration Constants Referenced

From `/src/games/terminal-pong/config.ts`:

- **BALL_CONFIG:**
  - `speedInitial: 5`
  - `speedMax: 10`
  - `speedIncrement: 0.15`
  - `slowMultiplier: 0.7`

- **PADDLE_CONFIG:**
  - `speed: 8`
  - `speedBoosted: 12`
  - `height: 100`
  - `heightBoosted: 150`

- **RULES_CONFIG:**
  - `winningScore: 5`

- **POWERUP_CONFIG:**
  - `duration: 5000` (ms)
  - `spawnIntervalMin: 10000` (ms)
  - `spawnIntervalMax: 15000` (ms)

- **AI_CONFIG:**
  - `speedCap: 5`
  - `errorMarginMin: 20`
  - `errorMarginMax: 60`
  - `missChance: 0.15`
  - `predictionUpdateInterval: 200` (ms)

## Mock Utilities

Tests use factory functions from `/tests/mocks/phaser-mocks.ts`:

- `createPongGameState()` - Creates game state with default values
- `createPongAIState()` - Creates AI state with default values
- `createPongInputState()` - Creates input state with default values
- `createMockEventEmitter()` - Creates mock event emitter for testing

## Running Tests

```bash
# Run all Terminal Pong tests
npm test -- tests/unit/terminal-pong/

# Run specific test file
npm test -- tests/unit/terminal-pong/game-state.test.ts
npm test -- tests/unit/terminal-pong/ball-physics.test.ts
npm test -- tests/unit/terminal-pong/ai.test.ts
npm test -- tests/unit/terminal-pong/powerups.test.ts
npm test -- tests/unit/terminal-pong/input.test.ts

# Run with coverage
npm test -- tests/unit/terminal-pong/ --coverage

# Run in watch mode
npm test -- tests/unit/terminal-pong/ --watch
```

## Test Philosophy

These tests focus on **pure logic testing** without requiring Phaser runtime:

- **No canvas context required** - Tests run in Node.js environment
- **Pure function testing** - Logic extracted from game scene methods
- **Mock-based** - Using lightweight mocks instead of full Phaser instances
- **Fast execution** - All 120 tests complete in ~15ms
- **Comprehensive coverage** - 30+ tests across all major game systems

## Test Organization

Each test file follows this structure:

1. **Initialization Tests** - Verify default/initial state
2. **Core Logic Tests** - Test main functionality
3. **Edge Cases** - Boundary conditions and special scenarios
4. **Integration Points** - How systems interact

## Key Features Tested

- ✅ Game state management
- ✅ Scoring and win conditions
- ✅ Ball physics (velocity, speed, collisions)
- ✅ AI prediction and movement
- ✅ Power-up mechanics (spawn, collect, effects, expiration)
- ✅ Input handling (keyboard, touch, pause)
- ✅ Phase transitions
- ✅ Boundary clamping
- ✅ Time-based systems

## Contributing

When adding new features to Terminal Pong:

1. Add corresponding unit tests to the appropriate file
2. Follow the existing test structure and naming conventions
3. Use mock factories for state initialization
4. Test both success and failure cases
5. Verify configuration constants match `config.ts`
6. Run full test suite before committing

## Related Files

- Game Implementation: `/src/games/terminal-pong/scenes/MainScene.ts`
- Configuration: `/src/games/terminal-pong/config.ts`
- Types: `/src/games/terminal-pong/types/index.ts`
- Mock Utilities: `/tests/mocks/phaser-mocks.ts`
