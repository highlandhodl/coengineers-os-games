/**
 * Phaser Mock Utilities
 * Provides lightweight mocks for testing Phaser game logic without requiring a canvas context.
 */

import { vi } from 'vitest';

// =============================================================================
// Types (matching MainScene.ts interfaces)
// =============================================================================

export type GamePhase = 'loading' | 'playing' | 'paused' | 'boss_fight' | 'level_complete' | 'victory' | 'game_over';
export type PowerUpType = 'speed_boost' | 'slow_time' | 'shield' | 'rapid_fire';
export type BossState = 'intro' | 'idle' | 'projectile' | 'ground_pound' | 'stunned' | 'defeated';
export type EnemyType = 'terminal_block' | 'cursor' | 'time_clock' | 'gear' | 'fear_alien' | 'uncertainty_alien' | 'doubt_alien';

export interface GameState {
  phase: GamePhase;
  currentLevel: number;
  score: number;
  lives: number;
  tokensCollected: number;
  totalTokens: number;
  elapsedTime: number;
  levelStartTime: number;
  activePowerUp: PowerUpType | null;
  powerUpRemaining: number;
  lastCheckpointId: string | null;
  lastCheckpointX: number;
  lastCheckpointY: number;
  isMuted: boolean;
  isInvincible: boolean;
  invincibilityTimer: number;
  slowTimeActive: boolean;
  canShoot: boolean;
  lastShotTime: number;
  comboCount: number;
  comboTimer: number;
  stompStreak: number;
}

export interface BossGameState {
  active: boolean;
  health: number;
  maxHealth: number;
  state: BossState;
  stateTimer: number;
  attackCooldown: number;
  isVulnerable: boolean;
  sprite: MockSprite | null;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpPressed: boolean;
  jumpReleased: boolean;
  shoot: boolean;
  pause: boolean;
}

export interface MockPhysicsBody {
  velocity: { x: number; y: number };
  center: { x: number; y: number };
  blocked: { down: boolean; up: boolean; left: boolean; right: boolean };
  touching: { down: boolean; up: boolean; left: boolean; right: boolean };
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
  enable: boolean;
  allowGravity: boolean;
  setVelocity: ReturnType<typeof vi.fn>;
  setVelocityX: ReturnType<typeof vi.fn>;
  setVelocityY: ReturnType<typeof vi.fn>;
  setSize: ReturnType<typeof vi.fn>;
  setOffset: ReturnType<typeof vi.fn>;
  setAllowGravity: ReturnType<typeof vi.fn>;
  setImmovable: ReturnType<typeof vi.fn>;
  setCollideWorldBounds: ReturnType<typeof vi.fn>;
  setMaxVelocityY: ReturnType<typeof vi.fn>;
}

export interface MockSprite {
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
  body: MockPhysicsBody;
  data: Map<string, unknown>;
  getData: ReturnType<typeof vi.fn>;
  setData: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
  setTexture: ReturnType<typeof vi.fn>;
  setAlpha: ReturnType<typeof vi.fn>;
  setScale: ReturnType<typeof vi.fn>;
  setFlipX: ReturnType<typeof vi.fn>;
  setOrigin: ReturnType<typeof vi.fn>;
  setDepth: ReturnType<typeof vi.fn>;
  setTint: ReturnType<typeof vi.fn>;
  clearTint: ReturnType<typeof vi.fn>;
  setVisible: ReturnType<typeof vi.fn>;
  setImmovable: ReturnType<typeof vi.fn>;
  setRotation: ReturnType<typeof vi.fn>;
  getBounds: ReturnType<typeof vi.fn>;
  anims: {
    play: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  };
}

export interface MockText {
  setText: ReturnType<typeof vi.fn>;
  setOrigin: ReturnType<typeof vi.fn>;
  setColor: ReturnType<typeof vi.fn>;
  setDepth: ReturnType<typeof vi.fn>;
  setScrollFactor: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}

export interface MockEventEmitter {
  emit: ReturnType<typeof vi.fn>;
  on: ReturnType<typeof vi.fn>;
  off: ReturnType<typeof vi.fn>;
  once: ReturnType<typeof vi.fn>;
  listeners: Map<string, Array<(...args: unknown[]) => void>>;
}

export interface MockScene {
  time: {
    now: number;
    delayedCall: ReturnType<typeof vi.fn>;
  };
  events: MockEventEmitter;
  sound: {
    play: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
  };
  cameras: {
    main: {
      shake: ReturnType<typeof vi.fn>;
      flash: ReturnType<typeof vi.fn>;
      setBounds: ReturnType<typeof vi.fn>;
      startFollow: ReturnType<typeof vi.fn>;
      scrollX: number;
      scrollY: number;
    };
  };
  physics: {
    pause: ReturnType<typeof vi.fn>;
    resume: ReturnType<typeof vi.fn>;
    add: {
      sprite: ReturnType<typeof vi.fn>;
      group: ReturnType<typeof vi.fn>;
      staticGroup: ReturnType<typeof vi.fn>;
      collider: ReturnType<typeof vi.fn>;
      overlap: ReturnType<typeof vi.fn>;
    };
    world: {
      enable: ReturnType<typeof vi.fn>;
      setBounds: ReturnType<typeof vi.fn>;
    };
  };
  tweens: {
    add: ReturnType<typeof vi.fn>;
    killTweensOf: ReturnType<typeof vi.fn>;
  };
  add: {
    text: ReturnType<typeof vi.fn>;
    sprite: ReturnType<typeof vi.fn>;
    zone: ReturnType<typeof vi.fn>;
    tileSprite: ReturnType<typeof vi.fn>;
  };
  input: {
    keyboard: {
      createCursorKeys: ReturnType<typeof vi.fn>;
      addKey: ReturnType<typeof vi.fn>;
      on: ReturnType<typeof vi.fn>;
    };
  };
  anims: {
    create: ReturnType<typeof vi.fn>;
    exists: ReturnType<typeof vi.fn>;
  };
  scene: {
    launch: ReturnType<typeof vi.fn>;
    restart: ReturnType<typeof vi.fn>;
  };
  sys: {
    game: {
      device: {
        input: {
          touch: boolean;
        };
      };
    };
  };
}

export interface EnemyData {
  type: EnemyType;
  canBeStomped: boolean;
  points: number;
  movement: {
    type: 'stationary' | 'horizontal_patrol' | 'flying' | 'rotating' | 'erratic';
    minX?: number;
    maxX?: number;
    speed?: number;
    path?: Array<{ x: number; y: number }>;
    baseSpeed?: number;
    changeInterval?: number;
    centerX?: number;
    centerY?: number;
    radius?: number;
  };
  startX: number;
  startY: number;
  direction: number;
  timer: number;
  isFlying: boolean;
  shootInterval?: number;
  lastShot?: number;
}

// =============================================================================
// Mock Factory Functions
// =============================================================================

/**
 * Creates a mock physics body with default values
 */
export function createMockPhysicsBody(overrides: Partial<MockPhysicsBody> = {}): MockPhysicsBody {
  const body: MockPhysicsBody = {
    velocity: { x: 0, y: 0 },
    center: { x: 0, y: 0 },
    blocked: { down: false, up: false, left: false, right: false },
    touching: { down: false, up: false, left: false, right: false },
    top: 0,
    bottom: 32,
    left: 0,
    right: 32,
    width: 32,
    height: 32,
    enable: true,
    allowGravity: true,
    setVelocity: vi.fn((x: number, y: number) => {
      body.velocity.x = x;
      body.velocity.y = y;
    }),
    setVelocityX: vi.fn((x: number) => {
      body.velocity.x = x;
    }),
    setVelocityY: vi.fn((y: number) => {
      body.velocity.y = y;
    }),
    setSize: vi.fn(),
    setOffset: vi.fn(),
    setAllowGravity: vi.fn((value: boolean) => {
      body.allowGravity = value;
    }),
    setImmovable: vi.fn(),
    setCollideWorldBounds: vi.fn(),
    setMaxVelocityY: vi.fn(),
  };

  return { ...body, ...overrides };
}

/**
 * Creates a mock sprite with physics body
 */
export function createMockSprite(overrides: Partial<MockSprite> & { data?: Record<string, unknown> } = {}): MockSprite {
  const dataMap = new Map<string, unknown>(Object.entries(overrides.data || {}));

  const sprite: MockSprite = {
    x: 0,
    y: 0,
    width: 32,
    height: 32,
    active: true,
    body: createMockPhysicsBody(overrides.body as Partial<MockPhysicsBody>),
    data: dataMap,
    getData: vi.fn((key: string) => dataMap.get(key)),
    setData: vi.fn((key: string, value: unknown) => {
      dataMap.set(key, value);
      return sprite;
    }),
    destroy: vi.fn(() => {
      sprite.active = false;
    }),
    setTexture: vi.fn(),
    setAlpha: vi.fn(),
    setScale: vi.fn(),
    setFlipX: vi.fn(),
    setOrigin: vi.fn(),
    setDepth: vi.fn(),
    setTint: vi.fn(),
    clearTint: vi.fn(),
    setVisible: vi.fn(),
    setImmovable: vi.fn(),
    setRotation: vi.fn(),
    getBounds: vi.fn(() => ({
      x: sprite.x - sprite.width / 2,
      y: sprite.y - sprite.height / 2,
      width: sprite.width,
      height: sprite.height,
      contains: (px: number, py: number) => {
        return px >= sprite.x - sprite.width / 2 &&
               px <= sprite.x + sprite.width / 2 &&
               py >= sprite.y - sprite.height / 2 &&
               py <= sprite.y + sprite.height / 2;
      },
    })),
    anims: {
      play: vi.fn(),
      stop: vi.fn(),
    },
  };

  // Apply overrides (except data which is handled separately)
  const { data: _, body: bodyOverride, ...rest } = overrides;
  Object.assign(sprite, rest);
  if (bodyOverride) {
    sprite.body = createMockPhysicsBody(bodyOverride as Partial<MockPhysicsBody>);
  }

  return sprite;
}

/**
 * Creates a mock text object
 */
export function createMockText(): MockText {
  return {
    setText: vi.fn(),
    setOrigin: vi.fn(),
    setColor: vi.fn(),
    setDepth: vi.fn(),
    setScrollFactor: vi.fn(),
    destroy: vi.fn(),
  };
}

/**
 * Creates a mock event emitter with listener tracking
 */
export function createMockEventEmitter(): MockEventEmitter {
  const listeners = new Map<string, Array<(...args: unknown[]) => void>>();

  return {
    listeners,
    emit: vi.fn((event: string, ...args: unknown[]) => {
      const handlers = listeners.get(event);
      if (handlers) {
        handlers.forEach(handler => handler(...args));
      }
    }),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (!listeners.has(event)) {
        listeners.set(event, []);
      }
      listeners.get(event)!.push(handler);
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      const handlers = listeners.get(event);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    }),
    once: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      const wrapper = (...args: unknown[]) => {
        handler(...args);
        const handlers = listeners.get(event);
        if (handlers) {
          const index = handlers.indexOf(wrapper);
          if (index > -1) {
            handlers.splice(index, 1);
          }
        }
      };
      if (!listeners.has(event)) {
        listeners.set(event, []);
      }
      listeners.get(event)!.push(wrapper);
    }),
  };
}

/**
 * Creates a mock Phaser scene
 */
export function createMockScene(): MockScene {
  const events = createMockEventEmitter();

  return {
    time: {
      now: 0,
      delayedCall: vi.fn(),
    },
    events,
    sound: {
      play: vi.fn(),
      add: vi.fn(() => ({
        play: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        stop: vi.fn(),
      })),
    },
    cameras: {
      main: {
        shake: vi.fn(),
        flash: vi.fn(),
        setBounds: vi.fn(),
        startFollow: vi.fn(),
        scrollX: 0,
        scrollY: 0,
      },
    },
    physics: {
      pause: vi.fn(),
      resume: vi.fn(),
      add: {
        sprite: vi.fn(() => createMockSprite()),
        group: vi.fn(() => ({
          create: vi.fn(() => createMockSprite()),
          getChildren: vi.fn(() => []),
          add: vi.fn(),
        })),
        staticGroup: vi.fn(() => ({
          create: vi.fn(() => createMockSprite()),
          getChildren: vi.fn(() => []),
        })),
        collider: vi.fn(),
        overlap: vi.fn(),
      },
      world: {
        enable: vi.fn(),
        setBounds: vi.fn(),
      },
    },
    tweens: {
      add: vi.fn(),
      killTweensOf: vi.fn(),
    },
    add: {
      text: vi.fn(() => createMockText()),
      sprite: vi.fn(() => createMockSprite()),
      zone: vi.fn(() => ({
        setData: vi.fn(),
        body: createMockPhysicsBody(),
      })),
      tileSprite: vi.fn(() => ({
        setOrigin: vi.fn(),
        setScrollFactor: vi.fn(),
        setDepth: vi.fn(),
        setTint: vi.fn(),
        tilePositionX: 0,
        tilePositionY: 0,
      })),
    },
    input: {
      keyboard: {
        createCursorKeys: vi.fn(() => ({
          left: { isDown: false },
          right: { isDown: false },
          up: { isDown: false },
          down: { isDown: false },
        })),
        addKey: vi.fn(() => ({ isDown: false })),
        on: vi.fn(),
      },
    },
    anims: {
      create: vi.fn(),
      exists: vi.fn(() => false),
    },
    scene: {
      launch: vi.fn(),
      restart: vi.fn(),
    },
    sys: {
      game: {
        device: {
          input: {
            touch: false,
          },
        },
      },
    },
  };
}

/**
 * Creates a new game state with default values
 */
export function createGameState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'playing',
    currentLevel: 1,
    score: 0,
    lives: 3,
    tokensCollected: 0,
    totalTokens: 0,
    elapsedTime: 0,
    levelStartTime: 0,
    activePowerUp: null,
    powerUpRemaining: 0,
    lastCheckpointId: null,
    lastCheckpointX: 64,
    lastCheckpointY: 350,
    isMuted: false,
    isInvincible: false,
    invincibilityTimer: 0,
    slowTimeActive: false,
    canShoot: false,
    lastShotTime: 0,
    comboCount: 0,
    comboTimer: 0,
    stompStreak: 0,
    ...overrides,
  };
}

/**
 * Creates a boss state with initial values
 */
export function createBossState(initialState: BossState = 'idle'): BossGameState {
  return {
    active: true,
    health: 5,
    maxHealth: 5,
    state: initialState,
    stateTimer: 0,
    attackCooldown: 0,
    isVulnerable: initialState !== 'stunned' && initialState !== 'intro',
    sprite: null,
  };
}

/**
 * Creates a mock input state
 */
export function createMockInputState(overrides: Partial<InputState> = {}): InputState {
  return {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    jumpReleased: false,
    shoot: false,
    pause: false,
    ...overrides,
  };
}

/**
 * Creates mock enemy data
 */
export function createMockEnemyData(type: EnemyType, overrides: Partial<EnemyData> = {}): EnemyData {
  const canBeStomped = type !== 'terminal_block' && type !== 'gear';

  return {
    type,
    canBeStomped,
    points: 50,
    movement: {
      type: 'stationary',
    },
    startX: 100,
    startY: 100,
    direction: 1,
    timer: 0,
    isFlying: false,
    ...overrides,
  };
}

/**
 * Advances game time and updates time-dependent values
 */
export function advanceGameTime(gameState: GameState, deltaMs: number): GameState {
  const newState = { ...gameState };

  newState.elapsedTime += deltaMs;

  // Update invincibility timer
  if (newState.isInvincible && newState.invincibilityTimer > 0) {
    newState.invincibilityTimer -= deltaMs;
    if (newState.invincibilityTimer <= 0) {
      newState.isInvincible = false;
      newState.invincibilityTimer = 0;
    }
  }

  // Update power-up timer
  if (newState.activePowerUp && newState.powerUpRemaining > 0) {
    newState.powerUpRemaining -= deltaMs;
    if (newState.powerUpRemaining <= 0) {
      // Deactivate power-up effects
      if (newState.activePowerUp === 'slow_time') {
        newState.slowTimeActive = false;
      } else if (newState.activePowerUp === 'shield') {
        newState.isInvincible = false;
      } else if (newState.activePowerUp === 'rapid_fire') {
        newState.canShoot = false;
      }
      newState.activePowerUp = null;
      newState.powerUpRemaining = 0;
    }
  }

  // Update combo timer
  if (newState.comboTimer > 0) {
    newState.comboTimer -= deltaMs;
    if (newState.comboTimer <= 0) {
      newState.comboCount = 0;
      newState.stompStreak = 0;
      newState.comboTimer = 0;
    }
  }

  return newState;
}

// =============================================================================
// Game Logic Helpers (Pure Functions for Testing)
// =============================================================================

/**
 * Determines if player is stomping an enemy
 * Pure function extracted for testing - matches MainScene logic
 */
export function isStompingEnemy(
  playerVelocityY: number,
  playerCenterY: number,
  enemyCenterY: number,
  canBeStomped: boolean
): boolean {
  const playerFalling = playerVelocityY > 50; // Must be falling with some speed
  const playerAbove = playerCenterY < enemyCenterY; // Player's center is above enemy's center
  return playerFalling && playerAbove && canBeStomped;
}

/**
 * Damages the player and updates game state
 * Returns updated state and whether damage was applied
 */
export function damagePlayer(
  gameState: GameState,
  invincibilityDuration: number = 2000
): { newState: GameState; damageTaken: boolean } {
  if (gameState.isInvincible) {
    return { newState: gameState, damageTaken: false };
  }

  const newState = { ...gameState };
  newState.lives -= 1;
  newState.isInvincible = true;
  newState.invincibilityTimer = invincibilityDuration;

  return { newState, damageTaken: true };
}

/**
 * Activates a power-up and updates game state
 */
export function activatePowerUp(
  gameState: GameState,
  type: PowerUpType
): GameState {
  const newState = { ...gameState };

  // Deactivate previous power-up effects
  newState.slowTimeActive = false;
  if (newState.activePowerUp === 'shield') {
    newState.isInvincible = false;
  }
  newState.canShoot = false;

  // Set new power-up
  newState.activePowerUp = type;

  const durations: Record<PowerUpType, number> = {
    speed_boost: 10000,
    slow_time: 8000,
    shield: 10000,
    rapid_fire: 15000,
  };

  newState.powerUpRemaining = durations[type];

  // Apply effects
  switch (type) {
    case 'slow_time':
      newState.slowTimeActive = true;
      break;
    case 'shield':
      newState.isInvincible = true;
      break;
    case 'rapid_fire':
      newState.canShoot = true;
      break;
  }

  return newState;
}

/**
 * Updates power-up state each frame
 */
export function updatePowerUp(
  gameState: GameState,
  delta: number,
  isPaused: boolean = false
): GameState {
  if (!gameState.activePowerUp || gameState.powerUpRemaining <= 0) {
    return gameState;
  }

  // Don't decrement timer when paused
  if (isPaused) {
    return gameState;
  }

  const newState = { ...gameState };
  newState.powerUpRemaining -= delta;

  if (newState.powerUpRemaining <= 0) {
    // Deactivate power-up
    if (newState.activePowerUp === 'slow_time') {
      newState.slowTimeActive = false;
    } else if (newState.activePowerUp === 'shield') {
      newState.isInvincible = false;
    } else if (newState.activePowerUp === 'rapid_fire') {
      newState.canShoot = false;
    }
    newState.activePowerUp = null;
    newState.powerUpRemaining = 0;
  }

  return newState;
}

/**
 * Activates a checkpoint and updates game state
 */
export function activateCheckpoint(
  gameState: GameState,
  checkpointId: string,
  x: number,
  y: number
): GameState {
  return {
    ...gameState,
    lastCheckpointId: checkpointId,
    lastCheckpointX: x,
    lastCheckpointY: y - 32, // Player height offset
  };
}

/**
 * Calculates respawn position from checkpoint
 */
export function calculateRespawnPosition(
  checkpointX: number,
  checkpointY: number
): { x: number; y: number } {
  return {
    x: checkpointX,
    y: checkpointY - 32, // Player height offset to place on ground
  };
}

/**
 * Updates boss state machine
 */
export function updateBossState(
  bossState: BossGameState,
  delta: number
): BossGameState {
  const newState = { ...bossState };
  newState.stateTimer += delta;

  switch (newState.state) {
    case 'intro':
      if (newState.stateTimer >= 1500) {
        newState.state = 'idle';
        newState.stateTimer = 0;
        newState.isVulnerable = true;
      }
      break;

    case 'idle':
      if (newState.stateTimer >= 1000) {
        // Select attack (for testing, we'll just go to projectile)
        newState.state = 'projectile';
        newState.stateTimer = 0;
      }
      break;

    case 'projectile':
      // Projectile attack is instant, return to idle
      newState.state = 'idle';
      newState.stateTimer = 0;
      break;

    case 'ground_pound':
      if (newState.stateTimer >= 1000) {
        // Ground pound complete, return to idle
        newState.state = 'idle';
        newState.stateTimer = 0;
      }
      break;

    case 'stunned':
      if (newState.stateTimer >= 1500) {
        newState.state = 'idle';
        newState.stateTimer = 0;
        newState.isVulnerable = true;
      }
      break;

    case 'defeated':
      // Stay defeated
      break;
  }

  return newState;
}

/**
 * Damages the boss
 */
export function damageBoss(bossState: BossGameState): BossGameState {
  if (!bossState.isVulnerable) {
    return bossState;
  }

  const newState = { ...bossState };
  newState.health -= 1;
  newState.isVulnerable = false;
  newState.state = 'stunned';
  newState.stateTimer = 0;

  if (newState.health <= 0) {
    newState.state = 'defeated';
  }

  return newState;
}

/**
 * Respawns the player at checkpoint
 */
export function respawnPlayer(gameState: GameState): GameState {
  const newState = { ...gameState };
  newState.lives = 3; // Restore to full health on respawn
  newState.isInvincible = true;
  newState.invincibilityTimer = 2000;
  return newState;
}

// =============================================================================
// FUD Invaders State Types and Factory
// =============================================================================

export type FudAlienType = 'fear' | 'uncertainty' | 'doubt';
export type FudPowerUpType = 'shield' | 'rapid_fire' | 'spread_shot';
export type FudGamePhase = 'ready' | 'playing' | 'paused' | 'level_complete' | 'victory' | 'defeat';

export interface FudInvadersGameState {
  phase: FudGamePhase;
  currentLevel: number;
  score: number;
  highScore: number;
  lives: number;
  gameTime: number;
  levelStartTime: number;
  aliensDestroyedThisLevel: number;
  totalAliensDestroyed: number;
  shotsFired: number;
  shotsHit: number;
  lastAlienShootTime: number;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  winner: 'player' | 'fud' | null;
}

export interface FudFormationState {
  direction: 1 | -1;
  currentSpeed: number;
  totalAliens: number;
  aliveCount: number;
}

export interface FudActivePowerUp {
  type: FudPowerUpType;
  startTime: number;
  duration: number;
}

export interface FudInputState {
  leftPressed: boolean;
  rightPressed: boolean;
  shootPressed: boolean;
  pausePressed: boolean;
  inputMode: 'keyboard' | 'touch';
  lastInputTime: number;
}

export function createFudInvadersGameState(overrides: Partial<FudInvadersGameState> = {}): FudInvadersGameState {
  return {
    phase: 'ready',
    currentLevel: 1,
    score: 0,
    highScore: 0,
    lives: 3,
    gameTime: 0,
    levelStartTime: 0,
    aliensDestroyedThisLevel: 0,
    totalAliensDestroyed: 0,
    shotsFired: 0,
    shotsHit: 0,
    lastAlienShootTime: 0,
    isMuted: false,
    musicVolume: 0.5,
    sfxVolume: 0.7,
    winner: null,
    ...overrides,
  };
}

export function createFudFormationState(overrides: Partial<FudFormationState> = {}): FudFormationState {
  return {
    direction: 1,
    currentSpeed: 1,
    totalAliens: 55,
    aliveCount: 55,
    ...overrides,
  };
}

export function createFudInputState(overrides: Partial<FudInputState> = {}): FudInputState {
  return {
    leftPressed: false,
    rightPressed: false,
    shootPressed: false,
    pausePressed: false,
    inputMode: 'keyboard',
    lastInputTime: 0,
    ...overrides,
  };
}

// =============================================================================
// Terminal Pong State Types and Factory
// =============================================================================

export type PongGamePhase = 'ready' | 'playing' | 'paused' | 'point_scored' | 'victory' | 'defeat';
export type PongPowerUpType = 'speed_boost' | 'size_increase' | 'slow_ball';

export interface PongGameState {
  phase: PongGamePhase;
  playerScore: number;
  opponentScore: number;
  gameTime: number;
  lastPointTime: number;
  activePowerUp: PongActivePowerUp | null;
  nextPowerUpSpawnTime: number;
  currentPowerUp: PongCurrentPowerUp | null;
  rallyHits: number;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  winner: 'player' | 'opponent' | null;
}

export interface PongActivePowerUp {
  type: PongPowerUpType;
  remainingTime: number;
  startTime: number;
}

export interface PongCurrentPowerUp {
  x: number;
  y: number;
  type: PongPowerUpType;
  radius: number;
  isActive: boolean;
  color: string;
}

export interface PongAIState {
  targetY: number;
  lastPredictionTime: number;
  reactionDelay: number;
  errorOffset: number;
  difficultyLevel: number;
  missChance: number;
}

export interface PongInputState {
  upPressed: boolean;
  downPressed: boolean;
  isTouching: boolean;
  touchY: number;
  pausePressed: boolean;
  selectPressed: boolean;
  inputMode: 'keyboard' | 'touch';
  lastInputTime: number;
}

export function createPongGameState(overrides: Partial<PongGameState> = {}): PongGameState {
  return {
    phase: 'ready',
    playerScore: 0,
    opponentScore: 0,
    gameTime: 0,
    lastPointTime: 0,
    activePowerUp: null,
    nextPowerUpSpawnTime: 0,
    currentPowerUp: null,
    rallyHits: 0,
    isMuted: false,
    musicVolume: 0.5,
    sfxVolume: 0.7,
    winner: null,
    ...overrides,
  };
}

export function createPongAIState(overrides: Partial<PongAIState> = {}): PongAIState {
  return {
    targetY: 300,
    lastPredictionTime: 0,
    reactionDelay: 250,
    errorOffset: 0,
    difficultyLevel: 0.5,
    missChance: 0.15,
    ...overrides,
  };
}

export function createPongInputState(overrides: Partial<PongInputState> = {}): PongInputState {
  return {
    upPressed: false,
    downPressed: false,
    isTouching: false,
    touchY: 0,
    pausePressed: false,
    selectPressed: false,
    inputMode: 'keyboard',
    lastInputTime: 0,
    ...overrides,
  };
}

// =============================================================================
// Time Shooter State Types and Factory
// =============================================================================

export type TimeShooterGamePhase = 'ready' | 'playing' | 'paused' | 'level_complete' | 'victory' | 'defeat';
export type ClockType = 'standard' | 'fast' | 'large';

export interface TimeShooterGameState {
  phase: TimeShooterGamePhase;
  currentLevel: number;
  clocksDestroyedThisLevel: number;
  totalClocksDestroyed: number;
  score: number;
  highScore: number;
  lives: number;
  livesLostThisLevel: number;
  gameTime: number;
  levelStartTime: number;
  lastSpawnTime: number;
  activeClocks: ClockEnemy[];
  clockIdCounter: number;
  lastShotTime: number;
  shotsFired: number;
  shotsHit: number;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  winner: 'player' | 'time' | null;
  finalLevel: number;
}

export interface ClockEnemy {
  id: string;
  type: ClockType;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  baseY: number;
  direction: 'left' | 'right';
  hitboxRadius: number;
  speed: number;
  hasWaveMotion: boolean;
  waveAmplitude: number;
  waveFrequency: number;
  wavePhase: number;
  points: number;
  isActive: boolean;
  isDestroyed: boolean;
  sprite: string;
}

export interface TimeShooterInputState {
  pointerX: number;
  pointerY: number;
  isPointerDown: boolean;
  shootRequested: boolean;
  pauseRequested: boolean;
  inputMode: 'mouse' | 'touch';
  isTouchDevice: boolean;
  lastInputTime: number;
}

export function createTimeShooterGameState(overrides: Partial<TimeShooterGameState> = {}): TimeShooterGameState {
  return {
    phase: 'ready',
    currentLevel: 1,
    clocksDestroyedThisLevel: 0,
    totalClocksDestroyed: 0,
    score: 0,
    highScore: 0,
    lives: 3,
    livesLostThisLevel: 0,
    gameTime: 0,
    levelStartTime: 0,
    lastSpawnTime: 0,
    activeClocks: [],
    clockIdCounter: 0,
    lastShotTime: 0,
    shotsFired: 0,
    shotsHit: 0,
    isMuted: false,
    musicVolume: 0.5,
    sfxVolume: 0.7,
    winner: null,
    finalLevel: 1,
    ...overrides,
  };
}

export function createClockEnemy(overrides: Partial<ClockEnemy> = {}): ClockEnemy {
  return {
    id: 'clock_0',
    type: 'standard',
    x: 0,
    y: 300,
    velocityX: 2,
    velocityY: 0,
    baseY: 300,
    direction: 'left',
    hitboxRadius: 30,
    speed: 2,
    hasWaveMotion: false,
    waveAmplitude: 0,
    waveFrequency: 0,
    wavePhase: 0,
    points: 100,
    isActive: true,
    isDestroyed: false,
    sprite: 'clock_standard',
    ...overrides,
  };
}

export function createTimeShooterInputState(overrides: Partial<TimeShooterInputState> = {}): TimeShooterInputState {
  return {
    pointerX: 450,
    pointerY: 300,
    isPointerDown: false,
    shootRequested: false,
    pauseRequested: false,
    inputMode: 'mouse',
    isTouchDevice: false,
    lastInputTime: 0,
    ...overrides,
  };
}

// =============================================================================
// Hodl Snake State Types and Factory
// =============================================================================

export type SnakeDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type SnakeGamePhase = 'ready' | 'playing' | 'paused' | 'victory' | 'defeat';
export type PromptType = 'standard' | 'golden';
export type WinCondition = 'length' | 'time';

export interface SnakeSegment {
  gridX: number;
  gridY: number;
  role: 'head' | 'body' | 'tail';
  sprite?: unknown;
}

export interface PromptCollectible {
  gridX: number;
  gridY: number;
  type: PromptType;
  spawnTime: number;
  sprite?: unknown;
}

export interface SnakeGameState {
  phase: SnakeGamePhase;
  score: number;
  highScore: number;
  length: number;
  bestLength: number;
  elapsedTime: number;
  promptsCollected: number;
  speedTier: number;
  currentDirection: SnakeDirection;
  pendingDirection: SnakeDirection | null;
  isPaused: boolean;
  winCondition: WinCondition | null;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  lastMoveTime: number;
  lastGoldenSpawnTime: number;
}

export function createSnakeGameState(overrides: Partial<SnakeGameState> = {}): SnakeGameState {
  return {
    phase: 'ready',
    score: 0,
    highScore: 0,
    length: 3,
    bestLength: 0,
    elapsedTime: 0,
    promptsCollected: 0,
    speedTier: 0,
    currentDirection: 'RIGHT',
    pendingDirection: null,
    isPaused: false,
    winCondition: null,
    isMuted: false,
    musicVolume: 0.3,
    sfxVolume: 0.5,
    lastMoveTime: 0,
    lastGoldenSpawnTime: 0,
    ...overrides,
  };
}

export function createSnakeSegment(overrides: Partial<SnakeSegment> = {}): SnakeSegment {
  return {
    gridX: 10,
    gridY: 7,
    role: 'head',
    ...overrides,
  };
}

export function createPromptCollectible(overrides: Partial<PromptCollectible> = {}): PromptCollectible {
  return {
    gridX: 15,
    gridY: 7,
    type: 'standard',
    spawnTime: 0,
    ...overrides,
  };
}

// Snake direction vectors for movement testing
export const SNAKE_DIRECTION_VECTORS: Record<SnakeDirection, { x: number; y: number }> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export const SNAKE_OPPOSITE_DIRECTIONS: Record<SnakeDirection, SnakeDirection> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

// =============================================================================
// Hodl Kong State Types and Factory
// =============================================================================

export type KongGamePhase = 'loading' | 'ready' | 'playing' | 'paused' | 'death' | 'level_complete' | 'victory' | 'game_over';
export type KongClimbingStateType = 'ground' | 'climbing' | 'at_ladder_bottom' | 'at_ladder_top';
export type BarrelType = 'regular' | 'blue';

export interface KongGameState {
  phase: KongGamePhase;
  currentLevel: number;
  gameLoop: number;
  score: number;
  lives: number;
  bonusTimer: number;
  hasHammer: boolean;
  hammerTimer: number;
  isInvincible: boolean;
  invincibilityTimer: number;
  barrelsJumped: number;
  barrelsSmashed: number;
  fireballsSmashed: number;
  nextExtraLifeScore: number;
}

export interface KongClimbingState {
  state: KongClimbingStateType;
  ladderId: string | null;
  entryY: number;
}

export interface KongInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  pause: boolean;
}

export interface KongBarrelState {
  id: string;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  type: BarrelType;
  isOnLadder: boolean;
  ladderChance: number;
}

export function createKongGameState(overrides: Partial<KongGameState> = {}): KongGameState {
  return {
    phase: 'playing',
    currentLevel: 1,
    gameLoop: 1,
    score: 0,
    lives: 3,
    bonusTimer: 5000,
    hasHammer: false,
    hammerTimer: 0,
    isInvincible: false,
    invincibilityTimer: 0,
    barrelsJumped: 0,
    barrelsSmashed: 0,
    fireballsSmashed: 0,
    nextExtraLifeScore: 10000,
    ...overrides,
  };
}

export function createKongClimbingState(overrides: Partial<KongClimbingState> = {}): KongClimbingState {
  return {
    state: 'ground',
    ladderId: null,
    entryY: 0,
    ...overrides,
  };
}

export function createKongInputState(overrides: Partial<KongInputState> = {}): KongInputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    pause: false,
    ...overrides,
  };
}

export function createKongBarrelState(overrides: Partial<KongBarrelState> = {}): KongBarrelState {
  return {
    id: `barrel_${Date.now()}`,
    x: 100,
    y: 100,
    velocityX: 120,
    velocityY: 0,
    type: 'regular',
    isOnLadder: false,
    ladderChance: 0.25,
    ...overrides,
  };
}

// Kong-specific helper functions for testing

/**
 * Determines if player can jump over a barrel
 */
export function canJumpOverBarrel(
  playerX: number,
  playerY: number,
  playerVelocityY: number,
  barrelX: number,
  barrelY: number,
  barrelRadius: number = 16
): boolean {
  const horizontalNear = Math.abs(playerX - barrelX) < barrelRadius * 2;
  const playerAbove = playerY < barrelY;
  const playerJumping = playerVelocityY < 0;
  return horizontalNear && playerAbove && playerJumping;
}

/**
 * Calculates score for barrel jump
 */
export function calculateBarrelJumpScore(barrelsInJump: number): number {
  if (barrelsInJump >= 2) return 300; // Double or more
  if (barrelsInJump === 1) return 100; // Single
  return 0;
}

/**
 * Updates bonus timer and returns points earned
 */
export function updateBonusTimer(
  bonusTimer: number,
  tickRate: number,
  decrement: number
): { newTimer: number; pointsLost: number } {
  const newTimer = Math.max(0, bonusTimer - decrement);
  const pointsLost = decrement;
  return { newTimer, pointsLost };
}

/**
 * Checks if player earned an extra life
 */
export function checkExtraLife(
  score: number,
  nextExtraLifeScore: number,
  extraLifeThreshold: number = 10000
): { earnedExtraLife: boolean; newThreshold: number } {
  if (score >= nextExtraLifeScore) {
    return {
      earnedExtraLife: true,
      newThreshold: nextExtraLifeScore + extraLifeThreshold,
    };
  }
  return { earnedExtraLife: false, newThreshold: nextExtraLifeScore };
}

/**
 * Transitions climbing state based on input and position
 */
export function transitionClimbingState(
  currentState: KongClimbingState,
  input: KongInputState,
  atLadderBottom: boolean,
  atLadderTop: boolean,
  onLadder: boolean
): KongClimbingState {
  const newState = { ...currentState };

  switch (currentState.state) {
    case 'ground':
      if (atLadderBottom && input.up) {
        newState.state = 'climbing';
      } else if (atLadderTop && input.down) {
        newState.state = 'climbing';
      } else if (atLadderBottom) {
        newState.state = 'at_ladder_bottom';
      }
      break;

    case 'at_ladder_bottom':
      if (input.up) {
        newState.state = 'climbing';
      } else if (!atLadderBottom) {
        newState.state = 'ground';
      }
      break;

    case 'climbing':
      if (atLadderTop && !input.down) {
        newState.state = 'at_ladder_top';
      } else if (!onLadder) {
        newState.state = 'ground';
      }
      break;

    case 'at_ladder_top':
      if (input.down) {
        newState.state = 'climbing';
      } else if (!atLadderTop) {
        newState.state = 'ground';
      }
      break;
  }

  return newState;
}

/**
 * Applies damage to player in Kong game
 */
export function applyKongDamage(
  gameState: KongGameState,
  invincibilityDuration: number = 2000
): { newState: KongGameState; damageTaken: boolean } {
  if (gameState.isInvincible || gameState.hasHammer) {
    return { newState: gameState, damageTaken: false };
  }

  const newState = { ...gameState };
  newState.lives -= 1;
  newState.isInvincible = true;
  newState.invincibilityTimer = invincibilityDuration;
  newState.phase = newState.lives > 0 ? 'death' : 'game_over';

  return { newState, damageTaken: true };
}

/**
 * Transitions game phase
 */
export function transitionKongPhase(
  gameState: KongGameState,
  newPhase: KongGamePhase
): KongGameState {
  return { ...gameState, phase: newPhase };
}

/**
 * Advances to next level
 */
export function advanceKongLevel(gameState: KongGameState): KongGameState {
  const newState = { ...gameState };

  if (newState.currentLevel >= 4) {
    // Complete loop, increase game loop and reset level
    newState.gameLoop += 1;
    newState.currentLevel = 1;
  } else {
    newState.currentLevel += 1;
  }

  // Reset bonus timer for new level
  newState.bonusTimer = 5000;
  newState.phase = 'playing';

  return newState;
}
