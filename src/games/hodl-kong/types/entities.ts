/**
 * Entity Type Definitions for HODL Kong
 * Player, barrels, fireballs, Giant Ape, and level elements.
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

// Player facing direction
export type FacingDirection = 'left' | 'right';

/**
 * Player Animation States
 * Extended for ladder climbing and hammer
 */
export type PlayerAnimation =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'climb'              // On ladder, moving
  | 'climb_idle'         // On ladder, stopped
  | 'hammer_walk'        // Walking with hammer
  | 'hammer_idle'        // Standing with hammer
  | 'hammer_swing'       // Hammer swing animation
  | 'death';

/**
 * Player Climbing State Machine
 * Manages transitions between ground and ladder states
 */
export type ClimbingState =
  | 'ground'             // Normal movement, not on ladder
  | 'ladder_overlap'     // Overlapping ladder, can attach with up/down
  | 'climbing'           // On ladder, vertical movement only
  | 'ladder_top';        // At top of ladder, can dismount

/**
 * Player State Interface
 * Extended from hodl-platformer with climbing and hammer mechanics
 */
export interface PlayerState {
  // Position & Physics
  position: Vector2;
  velocity: Vector2;
  facing: FacingDirection;

  // Movement State
  isGrounded: boolean;
  isJumping: boolean;
  isClimbing: boolean;             // On ladder
  climbingLadderId: string | null; // Which ladder player is on
  climbingState: ClimbingState;

  // Combat State (Hammer)
  hasHammer: boolean;
  hammerTimer: number;             // Remaining hammer time (ms)
  hammerSwingPhase: 'left' | 'right';

  // Invincibility (after respawn)
  isInvincible: boolean;
  invincibilityTimer: number;

  // Animation
  currentAnimation: PlayerAnimation;

  // Fall tracking (for death detection)
  fallStartY: number | null;       // Y position when started falling
}

/**
 * Barrel State
 * Represents a rolling barrel enemy
 */
export interface BarrelState {
  id: string;
  position: Vector2;
  velocity: Vector2;

  // Platform tracking
  currentPlatformId: string;
  isOnSlope: boolean;
  slopeDirection: 'left' | 'right' | 'flat';

  // Barrel type
  isBlue: boolean;                 // Blue barrels go to Oil Drum

  // Ladder interaction
  ladderCheckCooldown: number;     // Prevent double-checking same ladder
  isDescendingLadder: boolean;
  descendingLadderId: string | null;
  descendProgress: number;         // 0-1 progress down ladder

  // Lifecycle
  isActive: boolean;
  spawnTime: number;
}

/**
 * Fireball State
 * Spawned from Oil Drum, tracks player
 */
export interface FireballState {
  id: string;
  position: Vector2;
  velocity: Vector2;

  // AI behavior
  targetPosition: Vector2;         // Player position for tracking
  movementPattern: 'chase' | 'wander';
  directionChangeTimer: number;

  // Platform tracking
  currentPlatformId: string;
  canClimbLadders: boolean;        // Fireballs can use ladders

  // Ladder climbing
  isClimbingLadder: boolean;
  climbingLadderId: string | null;

  isActive: boolean;
}

/**
 * Giant Ape Animation States
 */
export type ApeAnimation =
  | 'idle'
  | 'throw_windup'
  | 'throw_release'
  | 'chest_pound'        // Victory taunt
  | 'climb'              // Intro sequence
  | 'fall';              // Level 4 defeat

/**
 * Giant Ape State
 * The barrel-throwing antagonist
 */
export interface GiantApeState {
  position: Vector2;

  // Animation state
  currentAnimation: ApeAnimation;
  animationTimer: number;

  // Barrel throwing
  barrelThrowCooldown: number;
  barrelThrowPattern: 'regular' | 'blue';  // Alternates based on rules
  nextBarrelBlue: boolean;

  // Level intro
  isIntroPlaying: boolean;
  introPhase: number;

  // Level 4 specific
  isDefeated: boolean;
}

/**
 * Hammer Pickup
 * Collectible power-up
 */
export interface HammerPickup {
  id: string;
  position: Vector2;
  isCollected: boolean;
  respawnTimer: number;            // If respawning (0 = no respawn)
}

/**
 * Oil Drum State
 * Spawns fireballs when blue barrels enter
 */
export interface OilDrumState {
  position: Vector2;

  // Fireball spawning
  activeFireballs: number;         // Track spawned fireballs
  maxFireballs: number;            // Default: 5

  // Visual state
  flameAnimation: number;
  isIgnited: boolean;              // Ignites when first blue barrel enters
  igniteTimer: number;             // Animation timer for ignition
}

/**
 * Captured Friend (Goal)
 * Displayed at top of level
 */
export interface CapturedFriendState {
  position: Vector2;
  animationTimer: number;
  helpTextVisible: boolean;        // Flashing "HELP!" text
  helpTextTimer: number;
}

/**
 * Rivet State (Level 4)
 */
export interface RivetState {
  id: string;
  position: Vector2;
  isRemoved: boolean;
  removeAnimation: number;
}

/**
 * Conveyor Belt State (Level 2)
 */
export interface ConveyorBeltState {
  id: string;
  position: Vector2;
  width: number;
  direction: 'left' | 'right';
  speed: number;
  animationFrame: number;
}

/**
 * Elevator Platform State (Level 3)
 */
export interface ElevatorState {
  id: string;
  position: Vector2;
  width: number;
  minY: number;
  maxY: number;
  speed: number;
  direction: 'up' | 'down';
}

/**
 * Spring Hazard State (Level 3)
 */
export interface SpringState {
  id: string;
  position: Vector2;
  velocity: Vector2;
  bounceHeight: number;
  bouncePhase: number;
}

/**
 * Input State
 * For both keyboard and touch controls
 */
export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;                     // Climb up / attach to ladder
  down: boolean;                   // Climb down
  jump: boolean;
  jumpPressed: boolean;            // Just pressed this frame
  pause: boolean;
}

/**
 * Combined mobile + keyboard input state
 */
export interface CombinedInputState {
  mobile: {
    left: boolean;
    right: boolean;
    up: boolean;
    down: boolean;
    jump: boolean;
  };
  keyboard: {
    left: boolean;
    right: boolean;
    up: boolean;
    down: boolean;
    jump: boolean;
  };
}
