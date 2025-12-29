/**
 * Entity Type Definitions for Hodl's Ultimate Challenge
 * Player, enemies, hazards, collectibles, and projectiles.
 */

// Vector2 helper type
export interface Vector2 {
  x: number;
  y: number;
}

// Rectangle helper type
export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Player animation states
export type PlayerAnimation =
  | 'idle'
  | 'run'
  | 'jump_up'
  | 'fall_down'
  | 'hurt'
  | 'death'
  | 'victory';

// Player facing direction
export type FacingDirection = 'left' | 'right';

// Power-up types
export type PowerUpType =
  | 'speed_boost'    // +50% movement speed (10s)
  | 'slow_time'      // 50% game speed (8s)
  | 'shield'         // Invincibility (10s)
  | 'rapid_fire';    // Projectile shooting (15s)

// Player state interface
export interface PlayerState {
  // Position & Physics
  position: Vector2;
  velocity: Vector2;
  facing: FacingDirection;

  // State
  health: number;                 // 0-3 hearts
  isGrounded: boolean;
  isJumping: boolean;
  isInvincible: boolean;
  invincibilityTimer: number;

  // Power-ups
  activePowerUp: PowerUpType | null;
  powerUpTimer: number;
  speedMultiplier: number;
  canShoot: boolean;

  // Animation
  currentAnimation: PlayerAnimation;
}

// Enemy types by level
export type EnemyType =
  // Level 1: Terminal Zone
  | 'terminal_block'    // Stationary obstacle
  | 'cursor'            // Horizontal patrol

  // Level 2: Clock Tower
  | 'time_clock'        // Flying enemy
  | 'gear'              // Rotating hazard (unstompable)

  // Level 3: FUD Fortress
  | 'fear_alien'        // Predictable patrol
  | 'uncertainty_alien' // Erratic movement
  | 'doubt_alien'       // Stationary shooter

  // Boss
  | 'giant_fud';

// Movement pattern types
export type MovementPattern =
  | { type: 'stationary' }
  | { type: 'horizontal_patrol'; minX: number; maxX: number; speed: number }
  | { type: 'vertical_patrol'; minY: number; maxY: number; speed: number }
  | { type: 'flying'; path: Vector2[]; speed: number }
  | { type: 'erratic'; baseSpeed: number; changeInterval: number }
  | { type: 'rotating'; centerX: number; centerY: number; radius: number; speed: number };

// Base enemy state
export interface EnemyState {
  id: string;
  type: EnemyType;
  position: Vector2;
  velocity: Vector2;
  health: number;
  isAlive: boolean;
  canBeStomped: boolean;
  movementPattern: MovementPattern;
  pointValue: number;
}

// Boss states
export type BossState =
  | 'intro'           // Initial appearance
  | 'idle'            // Between attacks
  | 'projectile'      // Firing energy balls
  | 'ground_pound'    // Jump + shockwave
  | 'stunned'         // After taking damage
  | 'defeated';       // Death animation

// Boss attack configuration
export interface BossAttack {
  type: 'projectile' | 'ground_pound';
  phase: number;      // Attack phase (wind-up, execute, recover)
  timer: number;
}

// Giant FUD boss state
export interface GiantFudBossState extends EnemyState {
  type: 'giant_fud';
  health: number;     // 5 hits to defeat
  state: BossState;
  stateTimer: number;
  attackCooldown: number;
  currentAttack: BossAttack | null;
  isVulnerable: boolean;
  stunTimer: number;
}

// Hazard types
export type HazardType =
  | 'pit'             // Bottomless - instant respawn
  | 'cursor_barrier'  // Blinking obstacle
  | 'pendulum'        // Swinging hazard
  | 'conveyor_belt'   // Pushes player
  | 'doubt_fog'       // Obscures vision
  | 'fear_zone';      // Slows movement

// Hazard effect types
export interface HazardEffect {
  type: 'damage' | 'instant_death' | 'slow' | 'push' | 'obscure';
  value?: number;     // Slow percentage, push force, etc.
}

// Hazard state
export interface HazardState {
  id: string;
  type: HazardType;
  position: Vector2;
  bounds: Rectangle;
  isActive: boolean;
  damage: number;
  effect: HazardEffect;
}

// Platform types
export type PlatformType =
  | 'ground'          // Level floor
  | 'static'          // Floating platform
  | 'moving'          // Moving platform
  | 'crumbling'       // Falls after standing on
  | 'gear_platform';  // Level 2 rotating

// Collectible types
export type CollectibleType =
  | 'ai_token'        // Score collectible (+100)
  | 'health_heart';   // Restore 1 heart

// Collectible effect
export interface CollectibleEffect {
  type: 'score' | 'health';
  value: number;
}

// Collectible state
export interface CollectibleState {
  id: string;
  type: CollectibleType;
  position: Vector2;
  isCollected: boolean;
  pointValue: number;
  effect: CollectibleEffect;
}

// Power-up state
export interface PowerUpState {
  id: string;
  type: PowerUpType;
  position: Vector2;
  isCollected: boolean;
  duration: number;   // Effect duration in ms
}

// Checkpoint state
export interface CheckpointState {
  id: string;
  levelId: number;
  position: Vector2;
  isActivated: boolean;
}

// Projectile owner types
export type ProjectileOwner = 'player' | 'enemy' | 'boss';

// Projectile state
export interface ProjectileState {
  id: string;
  owner: ProjectileOwner;
  position: Vector2;
  velocity: Vector2;
  damage: number;
}

// Input state for both keyboard and touch
export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpPressed: boolean;
  jumpReleased: boolean;
  shoot: boolean;
  pause: boolean;
}
