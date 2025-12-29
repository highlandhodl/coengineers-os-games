/**
 * Level 2 Configuration: Clock Tower
 * Steampunk-themed vertical level with sepia/bronze tones.
 * ~75 seconds, introduces moving platforms and timing challenges.
 */

import type { LevelConfig } from '../types';

export const LEVEL_2_CONFIG: LevelConfig = {
  id: 2,
  name: 'Clock Tower',
  theme: 'clocktower',
  width: 3600,
  height: 450,
  targetTime: 75,
  playerSpawn: { x: 64, y: 350 },
  musicKey: 'music_level2',

  background: {
    farLayer: 'bg_clock_far',
    midLayer: 'bg_clock_mid',
    nearLayer: 'bg_clock_near',
    parallaxFactors: [0.1, 0.35, 0.65],
    tint: 0xd97706, // Amber/bronze tint
  },

  platforms: [
    // Starting area
    { id: 'ground_1', x: 0, y: 418, width: 300, type: 'ground', tileKey: 'platform_clock' },
    { id: 'start_float', x: 150, y: 340, width: 96, type: 'static', tileKey: 'platform_clock' },

    // First section - simple jumps
    { id: 'sec1_1', x: 350, y: 380, width: 128, type: 'static', tileKey: 'platform_clock' },
    { id: 'sec1_2', x: 520, y: 320, width: 96, type: 'static', tileKey: 'platform_clock' },
    { id: 'sec1_3', x: 680, y: 260, width: 128, type: 'static', tileKey: 'platform_clock' },

    // Moving platform section
    { id: 'moving_1', x: 850, y: 300, width: 96, type: 'moving', tileKey: 'platform_clock',
      movement: { points: [{ x: 850, y: 300 }, { x: 850, y: 180 }], speed: 60, loop: true } },
    { id: 'sec2_1', x: 1000, y: 200, width: 128, type: 'static', tileKey: 'platform_clock' },
    { id: 'moving_2', x: 1180, y: 250, width: 96, type: 'moving', tileKey: 'platform_clock',
      movement: { points: [{ x: 1180, y: 250 }, { x: 1350, y: 250 }], speed: 80, loop: true } },

    // Checkpoint 1 area
    { id: 'cp1_ground', x: 1450, y: 418, width: 200, type: 'ground', tileKey: 'platform_clock' },
    { id: 'cp1_float', x: 1500, y: 340, width: 96, type: 'static', tileKey: 'platform_clock' },

    // Conveyor section
    { id: 'conv_1', x: 1700, y: 380, width: 200, type: 'static', tileKey: 'platform_clock' },
    { id: 'conv_2', x: 1950, y: 340, width: 160, type: 'static', tileKey: 'platform_clock' },
    { id: 'conv_3', x: 2150, y: 300, width: 160, type: 'static', tileKey: 'platform_clock' },

    // Gear platform section (dangerous)
    { id: 'gear_area_1', x: 2400, y: 350, width: 128, type: 'static', tileKey: 'platform_clock' },
    { id: 'gear_area_2', x: 2600, y: 280, width: 96, type: 'static', tileKey: 'platform_clock' },
    { id: 'gear_area_3', x: 2750, y: 220, width: 128, type: 'static', tileKey: 'platform_clock' },

    // Checkpoint 2 area
    { id: 'cp2_ground', x: 2950, y: 418, width: 200, type: 'ground', tileKey: 'platform_clock' },

    // Final ascent - adjusted for better flow with double jump
    { id: 'final_1', x: 3100, y: 350, width: 96, type: 'static', tileKey: 'platform_clock' },
    { id: 'final_2', x: 3220, y: 280, width: 96, type: 'static', tileKey: 'platform_clock' },
    { id: 'final_step', x: 3350, y: 340, width: 64, type: 'static', tileKey: 'platform_clock' }, // Stepping stone
    { id: 'moving_3', x: 3420, y: 300, width: 96, type: 'moving', tileKey: 'platform_clock',
      movement: { points: [{ x: 3420, y: 300 }, { x: 3420, y: 200 }], speed: 70, loop: true } },
    { id: 'exit_platform', x: 3520, y: 260, width: 128, type: 'static', tileKey: 'platform_clock' }, // Lowered from y:200
  ],

  enemies: [
    // Time Clock enemies (flying)
    { id: 'clock_1', type: 'time_clock', x: 400, y: 300,
      movement: { type: 'flying', path: [{ x: 400, y: 300 }, { x: 600, y: 250 }, { x: 400, y: 200 }], speed: 70 } },
    { id: 'clock_2', type: 'time_clock', x: 900, y: 150,
      movement: { type: 'flying', path: [{ x: 900, y: 150 }, { x: 1100, y: 150 }], speed: 80 } },
    { id: 'clock_3', type: 'time_clock', x: 1600, y: 280,
      movement: { type: 'flying', path: [{ x: 1600, y: 280 }, { x: 1800, y: 200 }, { x: 1600, y: 280 }], speed: 60 } },
    { id: 'clock_4', type: 'time_clock', x: 2200, y: 200,
      movement: { type: 'flying', path: [{ x: 2200, y: 200 }, { x: 2350, y: 250 }, { x: 2200, y: 300 }], speed: 75 } },
    { id: 'clock_5', type: 'time_clock', x: 3000, y: 280,
      movement: { type: 'flying', path: [{ x: 3000, y: 280 }, { x: 3200, y: 200 }], speed: 85 } },

    // Gear enemies (rotating, unstompable)
    { id: 'gear_1', type: 'gear', x: 2500, y: 300,
      movement: { type: 'rotating', centerX: 2500, centerY: 300, radius: 40, speed: 2 } },
    { id: 'gear_2', type: 'gear', x: 2680, y: 230,
      movement: { type: 'rotating', centerX: 2680, centerY: 230, radius: 35, speed: -2.5 } },
    { id: 'gear_3', type: 'gear', x: 2850, y: 280,
      movement: { type: 'rotating', centerX: 2850, centerY: 280, radius: 45, speed: 1.8 } },
  ],

  hazards: [
    // Pits
    { id: 'pit_1', type: 'pit', x: 300, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_2', type: 'pit', x: 1400, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_3', type: 'pit', x: 2350, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_4', type: 'pit', x: 2900, y: 420, width: 50, height: 50, properties: {} },

    // Pendulums
    { id: 'pend_1', type: 'pendulum', x: 750, y: 150, width: 32, height: 32,
      properties: { swingAngle: 60, swingSpeed: 2.5 } },
    { id: 'pend_2', type: 'pendulum', x: 1850, y: 180, width: 32, height: 32,
      properties: { swingAngle: 70, swingSpeed: 2.0 } },
    { id: 'pend_3', type: 'pendulum', x: 2050, y: 140, width: 32, height: 32,
      properties: { swingAngle: 55, swingSpeed: 2.8 } },
    { id: 'pend_4', type: 'pendulum', x: 3280, y: 160, width: 32, height: 32,
      properties: { swingAngle: 65, swingSpeed: 2.2 } },

    // Conveyor belts (push player backward)
    { id: 'conv_haz_1', type: 'conveyor_belt', x: 1700, y: 380, width: 200, height: 16,
      properties: { pushForce: 50, pushDirection: 'left' } },
    { id: 'conv_haz_2', type: 'conveyor_belt', x: 1950, y: 340, width: 160, height: 16,
      properties: { pushForce: 60, pushDirection: 'left' } },
    { id: 'conv_haz_3', type: 'conveyor_belt', x: 2150, y: 300, width: 160, height: 16,
      properties: { pushForce: 70, pushDirection: 'left' } },
  ],

  collectibles: [
    // AI Tokens
    { id: 'token_1', type: 'ai_token', x: 200, y: 380 },
    { id: 'token_2', type: 'ai_token', x: 200, y: 310 },
    { id: 'token_3', type: 'ai_token', x: 420, y: 340 },
    { id: 'token_4', type: 'ai_token', x: 570, y: 280 },
    { id: 'token_5', type: 'ai_token', x: 750, y: 220 },
    { id: 'token_6', type: 'ai_token', x: 900, y: 240 },
    { id: 'token_7', type: 'ai_token', x: 1050, y: 160 },
    { id: 'token_8', type: 'ai_token', x: 1280, y: 210 },
    { id: 'token_9', type: 'ai_token', x: 1550, y: 300 },
    { id: 'token_10', type: 'ai_token', x: 1800, y: 300 },
    { id: 'token_11', type: 'ai_token', x: 2050, y: 260 },
    { id: 'token_12', type: 'ai_token', x: 2250, y: 260 },
    { id: 'token_13', type: 'ai_token', x: 2500, y: 310 },
    { id: 'token_14', type: 'ai_token', x: 2700, y: 240 },
    { id: 'token_15', type: 'ai_token', x: 2850, y: 180 },
    { id: 'token_16', type: 'ai_token', x: 3050, y: 380 },
    { id: 'token_17', type: 'ai_token', x: 3150, y: 310 },
    { id: 'token_18', type: 'ai_token', x: 3280, y: 240 },
    { id: 'token_19', type: 'ai_token', x: 3400, y: 200 },
    { id: 'token_20', type: 'ai_token', x: 3530, y: 160 },

    // Health pickups
    { id: 'heart_1', type: 'health_heart', x: 1050, y: 380 },
    { id: 'heart_2', type: 'health_heart', x: 2400, y: 310 },
  ],

  checkpoints: [
    { id: 'cp_1', x: 1520, y: 386, order: 1 },
    { id: 'cp_2', x: 3020, y: 386, order: 2 },
  ],

  powerups: [
    { id: 'slowtime_1', type: 'slow_time', x: 1280, y: 160 },
    { id: 'slowtime_2', type: 'slow_time', x: 2750, y: 180 },
  ],

  exit: {
    x: 3570,
    y: 196,  // Adjusted to match lowered exit_platform
    width: 64,
    height: 80,
    type: 'clock_smash',
  },
};
