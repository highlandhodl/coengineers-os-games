/**
 * Level Configuration Index
 * HODL Kong - Classic Donkey Kong 4-level structure
 */

import type { LevelConfig } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, THEME } from '../config';

/**
 * Level 1: Girders (25m)
 * Classic sloped platforms with rolling barrels
 */
export const LEVEL_1_GIRDERS: LevelConfig = {
  id: 1,
  theme: 'girders',
  name: '25m',
  displayName: 'Girders',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,

  backgroundColor: THEME.background,
  musicKey: 'music_level1',

  // Player starts at bottom left on the ground platform
  playerSpawn: { x: 80, y: CANVAS_HEIGHT - 40 },

  // Goal at top next to Kong (captured friend)
  goalPosition: { x: 200, y: CANVAS_HEIGHT - 350 },

  // Giant Ape at top left on the top platform (y is where feet touch)
  apePosition: { x: 120, y: CANVAS_HEIGHT - 340 },

  // Barrel spawn config - spawns from Kong's position, rolls right
  apeBarrelSpawn: {
    position: { x: 160, y: CANVAS_HEIGHT - 350 },
    direction: 'right',
    initialSpeed: 120,
  },

  // Platforms (sloped girders) - classic DK style with visible slopes
  // Canvas height = 450, so positions are relative to that
  platforms: [
    // Ground floor - flat at bottom
    { id: 'ground', type: 'girder', x: 0, y: CANVAS_HEIGHT - 16, width: CANVAS_WIDTH, height: 16, slopeDirection: 'flat' },

    // Platform 1 - slopes down-left (right side is higher)
    // High end at right: y=380, low end at left after slope
    { id: 'plat1', type: 'girder', x: 40, y: CANVAS_HEIGHT - 70, width: CANVAS_WIDTH - 60, height: 16, slopeDirection: 'down-left', slopeAngle: 2 },

    // Platform 2 - slopes down-right (left side is higher)
    { id: 'plat2', type: 'girder', x: 40, y: CANVAS_HEIGHT - 140, width: CANVAS_WIDTH - 60, height: 16, slopeDirection: 'down-right', slopeAngle: 2 },

    // Platform 3 - slopes down-left
    { id: 'plat3', type: 'girder', x: 40, y: CANVAS_HEIGHT - 210, width: CANVAS_WIDTH - 60, height: 16, slopeDirection: 'down-left', slopeAngle: 2 },

    // Platform 4 - slopes down-right
    { id: 'plat4', type: 'girder', x: 40, y: CANVAS_HEIGHT - 280, width: CANVAS_WIDTH - 60, height: 16, slopeDirection: 'down-right', slopeAngle: 2 },

    // Top platform - flat for Kong to stand on
    { id: 'top', type: 'girder', x: 40, y: CANVAS_HEIGHT - 350, width: CANVAS_WIDTH - 60, height: 16, slopeDirection: 'flat' },
  ],

  // Ladders connecting platforms
  // NOTE: Ladders must account for sloped platforms - add one extra rung (32px) where needed
  ladders: [
    // Ladder 1: ground to plat1 - at RIGHT side (plat1 is high here, minimal slope effect)
    { id: 'ladder1', x: CANVAS_WIDTH - 80, y: CANVAS_HEIGHT - 86, height: 64, width: 16, isBroken: false, topPlatformId: 'plat1', bottomPlatformId: 'ground' },

    // Ladder 2: plat1 to plat2 - at LEFT side (plat1 slopes down here, +32px for slope)
    { id: 'ladder2', x: 80, y: CANVAS_HEIGHT - 156, height: 128, width: 16, isBroken: false, topPlatformId: 'plat2', bottomPlatformId: 'plat1' },

    // Ladder 3: plat2 to plat3 - at RIGHT side (plat2 slopes down here, +32px for slope)
    { id: 'ladder3', x: CANVAS_WIDTH - 80, y: CANVAS_HEIGHT - 226, height: 128, width: 16, isBroken: false, topPlatformId: 'plat3', bottomPlatformId: 'plat2' },

    // Ladder 4: plat3 to plat4 - at LEFT side (plat3 slopes down here, +32px for slope)
    { id: 'ladder4', x: 80, y: CANVAS_HEIGHT - 296, height: 128, width: 16, isBroken: false, topPlatformId: 'plat4', bottomPlatformId: 'plat3' },

    // Ladder 5: plat4 to top - at RIGHT side (plat4 slopes down here, +32px for slope)
    { id: 'ladder5', x: CANVAS_WIDTH - 80, y: CANVAS_HEIGHT - 366, height: 128, width: 16, isBroken: false, topPlatformId: 'top', bottomPlatformId: 'plat4' },

    // Broken ladder in middle (one-way up only)
    { id: 'ladder_broken', x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 156, height: 96, width: 16, isBroken: true, brokenDirection: 'up', topPlatformId: 'plat2', bottomPlatformId: 'plat1' },
  ],

  // Oil drum at bottom left
  oilDrum: {
    position: { x: 40, y: CANVAS_HEIGHT - 40 },
    initiallyIgnited: false,
    maxFireballs: 5,
  },

  // Hammer pickups
  hammers: [
    { id: 'hammer1', position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 100 }, respawns: false },
    { id: 'hammer2', position: { x: 200, y: CANVAS_HEIGHT - 240 }, respawns: false },
  ],

  // Win condition: reach the goal
  winCondition: {
    type: 'reach_goal',
    goalArea: { x: CANVAS_WIDTH / 2 - 20, y: 40, width: 40, height: 40 },
  },
};

/**
 * Level 2: Conveyors (50m)
 * Moving conveyor belts with pies/cement
 */
export const LEVEL_2_CONVEYORS: LevelConfig = {
  id: 2,
  theme: 'conveyors',
  name: '50m',
  displayName: 'Conveyors',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,

  backgroundColor: THEME.background,
  musicKey: 'music_level2',

  playerSpawn: { x: 60, y: CANVAS_HEIGHT - 60 },
  goalPosition: { x: CANVAS_WIDTH / 2, y: 60 },
  apePosition: { x: 80, y: 80 },

  apeBarrelSpawn: {
    position: { x: 120, y: 100 },
    direction: 'right',
    initialSpeed: 120,
  },

  platforms: [
    // Ground floor
    { id: 'ground', type: 'girder', x: 0, y: CANVAS_HEIGHT - 20, width: CANVAS_WIDTH, height: 16 },

    // Conveyor platforms
    { id: 'conv1', type: 'conveyor', x: 100, y: CANVAS_HEIGHT - 100, width: 200, height: 16, conveyorDirection: 'right', conveyorSpeed: 50 },
    { id: 'conv2', type: 'conveyor', x: CANVAS_WIDTH - 300, y: CANVAS_HEIGHT - 100, width: 200, height: 16, conveyorDirection: 'left', conveyorSpeed: 50 },

    { id: 'plat2', type: 'girder', x: 40, y: CANVAS_HEIGHT - 180, width: CANVAS_WIDTH - 80, height: 16 },
    { id: 'conv3', type: 'conveyor', x: 150, y: CANVAS_HEIGHT - 260, width: 250, height: 16, conveyorDirection: 'left', conveyorSpeed: 60 },
    { id: 'conv4', type: 'conveyor', x: CANVAS_WIDTH - 400, y: CANVAS_HEIGHT - 260, width: 250, height: 16, conveyorDirection: 'right', conveyorSpeed: 60 },

    { id: 'top', type: 'girder', x: 40, y: CANVAS_HEIGHT - 340, width: CANVAS_WIDTH - 80, height: 16 },
  ],

  ladders: [
    // Ladders positioned within platform bounds
    { id: 'ladder1', x: 120, y: CANVAS_HEIGHT - 100, height: 80, width: 16, isBroken: false, topPlatformId: 'conv1', bottomPlatformId: 'ground' },
    { id: 'ladder2', x: 480, y: CANVAS_HEIGHT - 100, height: 80, width: 16, isBroken: false, topPlatformId: 'conv2', bottomPlatformId: 'ground' },
    { id: 'ladder3', x: 280, y: CANVAS_HEIGHT - 180, height: 80, width: 16, isBroken: false, topPlatformId: 'plat2', bottomPlatformId: 'conv1' },
    { id: 'ladder4', x: 170, y: CANVAS_HEIGHT - 260, height: 80, width: 16, isBroken: false, topPlatformId: 'conv3', bottomPlatformId: 'plat2' },
    { id: 'ladder5', x: 430, y: CANVAS_HEIGHT - 340, height: 80, width: 16, isBroken: false, topPlatformId: 'top', bottomPlatformId: 'conv4' },
  ],

  oilDrum: {
    position: { x: 40, y: CANVAS_HEIGHT - 40 },
    initiallyIgnited: false,
    maxFireballs: 5,
  },

  hammers: [
    { id: 'hammer1', position: { x: 400, y: CANVAS_HEIGHT - 120 }, respawns: false },
    { id: 'hammer2', position: { x: 250, y: CANVAS_HEIGHT - 280 }, respawns: false },
  ],

  winCondition: {
    type: 'reach_goal',
    goalArea: { x: CANVAS_WIDTH / 2 - 20, y: 40, width: 40, height: 40 },
  },
};

/**
 * Level 3: Elevators (75m)
 * Vertical moving platforms and bouncing springs
 */
export const LEVEL_3_ELEVATORS: LevelConfig = {
  id: 3,
  theme: 'elevators',
  name: '75m',
  displayName: 'Elevators',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,

  backgroundColor: THEME.background,
  musicKey: 'music_level3',

  playerSpawn: { x: 60, y: CANVAS_HEIGHT - 60 },
  goalPosition: { x: CANVAS_WIDTH / 2, y: 60 },
  apePosition: { x: 80, y: 80 },

  apeBarrelSpawn: {
    position: { x: 120, y: 100 },
    direction: 'right',
    initialSpeed: 100, // Slower on elevator level
  },

  platforms: [
    // Ground
    { id: 'ground', type: 'girder', x: 0, y: CANVAS_HEIGHT - 20, width: CANVAS_WIDTH, height: 16 },

    // Left side platforms
    { id: 'left1', type: 'girder', x: 0, y: CANVAS_HEIGHT - 120, width: 200, height: 16 },
    { id: 'left2', type: 'girder', x: 0, y: CANVAS_HEIGHT - 240, width: 200, height: 16 },

    // Right side platforms
    { id: 'right1', type: 'girder', x: CANVAS_WIDTH - 200, y: CANVAS_HEIGHT - 120, width: 200, height: 16 },
    { id: 'right2', type: 'girder', x: CANVAS_WIDTH - 200, y: CANVAS_HEIGHT - 240, width: 200, height: 16 },

    // Top
    { id: 'top', type: 'girder', x: 200, y: CANVAS_HEIGHT - 340, width: CANVAS_WIDTH - 400, height: 16 },

    // Elevator platforms (special handling in MainScene)
    { id: 'elev1', type: 'elevator', x: 250, y: CANVAS_HEIGHT - 180, width: 60, height: 12, elevatorMinY: CANVAS_HEIGHT - 300, elevatorMaxY: CANVAS_HEIGHT - 60, elevatorSpeed: 80 },
    { id: 'elev2', type: 'elevator', x: CANVAS_WIDTH - 310, y: CANVAS_HEIGHT - 100, width: 60, height: 12, elevatorMinY: CANVAS_HEIGHT - 300, elevatorMaxY: CANVAS_HEIGHT - 60, elevatorSpeed: 80 },
  ],

  ladders: [
    { id: 'ladder1', x: 180, y: CANVAS_HEIGHT - 120, height: 100, width: 16, isBroken: false, topPlatformId: 'left1', bottomPlatformId: 'ground' },
    { id: 'ladder2', x: CANVAS_WIDTH - 200, y: CANVAS_HEIGHT - 120, height: 100, width: 16, isBroken: false, topPlatformId: 'right1', bottomPlatformId: 'ground' },
    { id: 'ladder3', x: 80, y: CANVAS_HEIGHT - 240, height: 120, width: 16, isBroken: false, topPlatformId: 'left2', bottomPlatformId: 'left1' },
    { id: 'ladder4', x: CANVAS_WIDTH - 100, y: CANVAS_HEIGHT - 240, height: 120, width: 16, isBroken: false, topPlatformId: 'right2', bottomPlatformId: 'right1' },
    // Two ladders to top - one from each side (positioned at platform overlaps)
    { id: 'ladder5L', x: 195, y: CANVAS_HEIGHT - 340, height: 100, width: 16, isBroken: false, topPlatformId: 'top', bottomPlatformId: 'left2' },
    { id: 'ladder5R', x: 405, y: CANVAS_HEIGHT - 340, height: 100, width: 16, isBroken: false, topPlatformId: 'top', bottomPlatformId: 'right2' },
  ],

  oilDrum: undefined, // No oil drum on elevator level

  hammers: [
    { id: 'hammer1', position: { x: 100, y: CANVAS_HEIGHT - 140 }, respawns: false },
    { id: 'hammer2', position: { x: CANVAS_WIDTH - 100, y: CANVAS_HEIGHT - 260 }, respawns: false },
  ],

  springs: [
    { id: 'spring1', spawnPosition: { x: 80, y: 100 }, targetPosition: { x: 200, y: CANVAS_HEIGHT }, bounceHeight: 100, active: true },
  ],

  winCondition: {
    type: 'reach_goal',
    goalArea: { x: CANVAS_WIDTH / 2 - 20, y: 40, width: 40, height: 40 },
  },
};

/**
 * Level 4: Rivets (100m)
 * Remove all rivets to defeat the ape
 */
export const LEVEL_4_RIVETS: LevelConfig = {
  id: 4,
  theme: 'rivets',
  name: '100m',
  displayName: 'Rivets',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,

  backgroundColor: THEME.background,
  musicKey: 'music_level4',

  playerSpawn: { x: 60, y: CANVAS_HEIGHT - 60 },
  goalPosition: { x: CANVAS_WIDTH / 2, y: 80 }, // Center top

  apePosition: { x: CANVAS_WIDTH / 2, y: 60 },

  apeBarrelSpawn: {
    position: { x: CANVAS_WIDTH / 2, y: 80 },
    direction: 'left',
    initialSpeed: 0, // No barrels on rivet level (only fireballs)
  },

  platforms: [
    // Ground
    { id: 'ground', type: 'girder', x: 0, y: CANVAS_HEIGHT - 20, width: CANVAS_WIDTH, height: 16 },

    // Symmetric platform structure
    { id: 'plat1L', type: 'girder', x: 0, y: CANVAS_HEIGHT - 100, width: 280, height: 16 },
    { id: 'plat1R', type: 'girder', x: CANVAS_WIDTH - 280, y: CANVAS_HEIGHT - 100, width: 280, height: 16 },

    { id: 'plat2L', type: 'girder', x: 0, y: CANVAS_HEIGHT - 180, width: 280, height: 16 },
    { id: 'plat2R', type: 'girder', x: CANVAS_WIDTH - 280, y: CANVAS_HEIGHT - 180, width: 280, height: 16 },

    { id: 'plat3', type: 'girder', x: 150, y: CANVAS_HEIGHT - 260, width: CANVAS_WIDTH - 300, height: 16 },

    { id: 'top', type: 'girder', x: 200, y: CANVAS_HEIGHT - 340, width: CANVAS_WIDTH - 400, height: 16 },
  ],

  ladders: [
    // Left side path
    { id: 'ladder1L', x: 100, y: CANVAS_HEIGHT - 100, height: 80, width: 16, isBroken: false, topPlatformId: 'plat1L', bottomPlatformId: 'ground' },
    { id: 'ladder2L', x: 250, y: CANVAS_HEIGHT - 180, height: 80, width: 16, isBroken: false, topPlatformId: 'plat2L', bottomPlatformId: 'plat1L' },

    // Right side path
    { id: 'ladder1R', x: CANVAS_WIDTH - 120, y: CANVAS_HEIGHT - 100, height: 80, width: 16, isBroken: false, topPlatformId: 'plat1R', bottomPlatformId: 'ground' },
    { id: 'ladder2R', x: CANVAS_WIDTH - 270, y: CANVAS_HEIGHT - 180, height: 80, width: 16, isBroken: false, topPlatformId: 'plat2R', bottomPlatformId: 'plat1R' },

    // Converging ladders to plat3 (positioned within overlapping platform regions)
    { id: 'ladder3L', x: 200, y: CANVAS_HEIGHT - 260, height: 80, width: 16, isBroken: false, topPlatformId: 'plat3', bottomPlatformId: 'plat2L' },
    { id: 'ladder3R', x: 400, y: CANVAS_HEIGHT - 260, height: 80, width: 16, isBroken: false, topPlatformId: 'plat3', bottomPlatformId: 'plat2R' },

    // Final ladder to top
    { id: 'ladder4', x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 340, height: 80, width: 16, isBroken: false, topPlatformId: 'top', bottomPlatformId: 'plat3' },
  ],

  oilDrum: undefined, // Fireballs spawn from edges

  hammers: [
    { id: 'hammer1', position: { x: 200, y: CANVAS_HEIGHT - 120 }, respawns: true, respawnTime: 30000 },
    { id: 'hammer2', position: { x: CANVAS_WIDTH - 200, y: CANVAS_HEIGHT - 200 }, respawns: true, respawnTime: 30000 },
  ],

  // Rivets to remove (8 total - 4 on each side)
  rivets: [
    { id: 'rivet1', position: { x: 280, y: CANVAS_HEIGHT - 100 }, platformId: 'plat1L' },
    { id: 'rivet2', position: { x: 280, y: CANVAS_HEIGHT - 180 }, platformId: 'plat2L' },
    { id: 'rivet3', position: { x: CANVAS_WIDTH - 280, y: CANVAS_HEIGHT - 100 }, platformId: 'plat1R' },
    { id: 'rivet4', position: { x: CANVAS_WIDTH - 280, y: CANVAS_HEIGHT - 180 }, platformId: 'plat2R' },
    { id: 'rivet5', position: { x: 150, y: CANVAS_HEIGHT - 260 }, platformId: 'plat3' },
    { id: 'rivet6', position: { x: CANVAS_WIDTH - 150, y: CANVAS_HEIGHT - 260 }, platformId: 'plat3' },
    { id: 'rivet7', position: { x: 200, y: CANVAS_HEIGHT - 340 }, platformId: 'top' },
    { id: 'rivet8', position: { x: CANVAS_WIDTH - 200, y: CANVAS_HEIGHT - 340 }, platformId: 'top' },
  ],

  // Win condition: remove all rivets
  winCondition: {
    type: 'remove_all_rivets',
    totalRivets: 8,
  },
};

/**
 * All levels array
 */
export const ALL_LEVELS: LevelConfig[] = [
  LEVEL_1_GIRDERS,
  LEVEL_2_CONVEYORS,
  LEVEL_3_ELEVATORS,
  LEVEL_4_RIVETS,
];

/**
 * Get level configuration by ID
 */
export function getLevelConfig(levelId: number): LevelConfig | undefined {
  return ALL_LEVELS.find((level) => level.id === levelId);
}
