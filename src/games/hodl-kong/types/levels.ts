/**
 * Level Type Definitions for HODL Kong
 * Based on classic Donkey Kong 4-level structure:
 * - Level 1: Girders (25m) - Sloped platforms, barrels
 * - Level 2: Conveyors (50m) - Moving belts, pies/cement
 * - Level 3: Elevators (75m) - Vertical platforms, springs
 * - Level 4: Rivets (100m) - Remove rivets to defeat ape
 */

import type { Vector2, Rectangle } from './entities';

/**
 * Level Theme - Each of the 4 classic stages
 */
export type LevelTheme = 'girders' | 'conveyors' | 'elevators' | 'rivets';

/**
 * Platform Types
 */
export type PlatformType =
  | 'girder'             // Standard solid platform
  | 'slope'              // Angled platform (barrels roll faster)
  | 'conveyor'           // Moving belt (Level 2)
  | 'elevator';          // Vertical platform (Level 3)

/**
 * Platform Slope Direction
 * Affects barrel rolling speed
 */
export type SlopeDirection = 'flat' | 'down-left' | 'down-right';

/**
 * Platform Configuration
 */
export interface PlatformConfig {
  id: string;
  type: PlatformType;
  x: number;
  y: number;
  width: number;
  height: number;

  // Slope properties
  slopeDirection?: SlopeDirection;
  slopeAngle?: number;            // Degrees, for visual rendering

  // Conveyor properties (Level 2)
  conveyorDirection?: 'left' | 'right';
  conveyorSpeed?: number;

  // Elevator properties (Level 3)
  elevatorMinY?: number;
  elevatorMaxY?: number;
  elevatorSpeed?: number;
}

/**
 * Ladder Configuration
 */
export interface LadderConfig {
  id: string;
  x: number;
  y: number;
  height: number;                  // Ladder length in pixels
  width: number;                   // Usually ~16-20px

  // Ladder behavior
  isBroken: boolean;               // Broken ladders only work one-way
  brokenDirection?: 'up' | 'down'; // Which way player can go

  // Platform connections
  topPlatformId: string;
  bottomPlatformId: string;
}

/**
 * Barrel Spawn Point (Giant Ape location)
 */
export interface BarrelSpawnConfig {
  position: Vector2;
  direction: 'left' | 'right';     // Initial roll direction
  initialSpeed: number;
}

/**
 * Oil Drum Configuration
 */
export interface OilDrumConfig {
  position: Vector2;
  initiallyIgnited: boolean;       // Usually false until blue barrel hits
  maxFireballs: number;            // Max concurrent fireballs
}

/**
 * Hammer Pickup Location
 */
export interface HammerSpawnConfig {
  id: string;
  position: Vector2;
  respawns: boolean;               // True if hammer reappears after use
  respawnTime?: number;            // ms until respawn
}

/**
 * Rivet Configuration (Level 4)
 */
export interface RivetConfig {
  id: string;
  position: Vector2;
  platformId: string;              // Which platform rivet holds up
}

/**
 * Spring Configuration (Level 3)
 */
export interface SpringSpawnConfig {
  id: string;
  spawnPosition: Vector2;
  targetPosition: Vector2;         // Where spring bounces to
  bounceHeight: number;
  active: boolean;
}

/**
 * Complete Level Configuration
 */
export interface LevelConfig {
  id: number;                      // 1-4
  theme: LevelTheme;
  name: string;                    // "25m", "50m", etc.
  displayName: string;             // "Girders", "Conveyors", etc.
  width: number;                   // Level width in pixels
  height: number;                  // Level height in pixels

  // Background
  backgroundColor: string;
  backgroundPattern?: string;      // Optional pattern texture

  // Audio
  musicKey: string;

  // Player spawn
  playerSpawn: Vector2;

  // Goal position (where captured friend is)
  goalPosition: Vector2;

  // Giant Ape
  apePosition: Vector2;
  apeBarrelSpawn: BarrelSpawnConfig;

  // Level elements
  platforms: PlatformConfig[];
  ladders: LadderConfig[];

  // Hazards
  oilDrum?: OilDrumConfig;         // Level 1 always has this
  hammers: HammerSpawnConfig[];

  // Level-specific elements
  conveyors?: PlatformConfig[];    // Level 2
  elevators?: PlatformConfig[];    // Level 3
  springs?: SpringSpawnConfig[];   // Level 3
  rivets?: RivetConfig[];          // Level 4

  // Win condition
  winCondition: LevelWinCondition;
}

/**
 * Level Win Condition
 */
export type LevelWinCondition =
  | { type: 'reach_goal'; goalArea: Rectangle }
  | { type: 'remove_all_rivets'; totalRivets: number };

/**
 * Level Completion Stats
 */
export interface LevelCompleteStats {
  levelId: number;
  bonusRemaining: number;
  barrelJumpScore: number;
  hammerSmashScore: number;
  totalScore: number;
  timeElapsed: number;
}

/**
 * Game Loop Difficulty
 * After completing all 4 levels, game loops with increased difficulty
 */
export interface DifficultyConfig {
  loop: number;                    // 1-4+ (difficulty increases each loop)
  barrelSpawnMultiplier: number;   // Faster spawning
  barrelSpeedMultiplier: number;   // Faster rolling
  fireballSpeedMultiplier: number; // Faster fireballs
  bonusDecayMultiplier: number;    // Faster bonus countdown
}
