/**
 * Level 3 Configuration: FUD Fortress
 * Dark alien fortress with purple/red tones.
 * ~90 seconds including boss, features all FUD enemy types.
 */

import type { LevelConfig } from '../types';

export const LEVEL_3_CONFIG: LevelConfig = {
  id: 3,
  name: 'FUD Fortress',
  theme: 'fud',
  width: 4800, // Main level + boss arena
  height: 450,
  targetTime: 90,
  playerSpawn: { x: 64, y: 350 },
  musicKey: 'music_boss',

  background: {
    farLayer: 'bg_fud_far',
    midLayer: 'bg_fud_mid',
    nearLayer: 'bg_fud_near',
    parallaxFactors: [0.08, 0.25, 0.55],
    tint: 0xa855f7, // Purple tint
  },

  platforms: [
    // Starting area
    { id: 'ground_1', x: 0, y: 418, width: 300, type: 'ground', tileKey: 'platform_fud' },
    { id: 'start_1', x: 200, y: 350, width: 96, type: 'static', tileKey: 'platform_fud' },
    { id: 'start_2', x: 350, y: 300, width: 96, type: 'static', tileKey: 'platform_fud' },

    // Fear Alien territory
    { id: 'fear_1', x: 500, y: 380, width: 200, type: 'static', tileKey: 'platform_fud' },
    { id: 'fear_2', x: 750, y: 320, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'fear_3', x: 920, y: 260, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'fear_ground', x: 1100, y: 418, width: 250, type: 'ground', tileKey: 'platform_fud' },

    // Checkpoint 1 area
    { id: 'cp1_plat', x: 1200, y: 340, width: 96, type: 'static', tileKey: 'platform_fud' },

    // Uncertainty Alien section
    { id: 'unc_1', x: 1400, y: 380, width: 160, type: 'static', tileKey: 'platform_fud' },
    { id: 'unc_2', x: 1600, y: 300, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'unc_3', x: 1780, y: 240, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'unc_4', x: 1950, y: 320, width: 160, type: 'static', tileKey: 'platform_fud' },
    { id: 'unc_ground', x: 2150, y: 418, width: 200, type: 'ground', tileKey: 'platform_fud' },

    // Doubt Alien corridor (shooter section)
    { id: 'doubt_1', x: 2400, y: 350, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'doubt_2', x: 2600, y: 280, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'doubt_3', x: 2800, y: 220, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'doubt_4', x: 3000, y: 300, width: 160, type: 'static', tileKey: 'platform_fud' },

    // Checkpoint 2 area
    { id: 'cp2_ground', x: 3200, y: 418, width: 200, type: 'ground', tileKey: 'platform_fud' },

    // Final approach to boss
    { id: 'final_1', x: 3450, y: 350, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'final_2', x: 3620, y: 280, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'final_3', x: 3800, y: 350, width: 128, type: 'static', tileKey: 'platform_fud' },

    // Pre-boss checkpoint platform
    { id: 'preboss', x: 3980, y: 418, width: 150, type: 'ground', tileKey: 'platform_fud' },

    // Boss arena (wide flat area)
    { id: 'boss_arena', x: 4200, y: 418, width: 600, type: 'ground', tileKey: 'platform_fud' },
    // Boss arena platforms for dodging
    { id: 'boss_left', x: 4250, y: 320, width: 96, type: 'static', tileKey: 'platform_fud' },
    { id: 'boss_mid', x: 4450, y: 280, width: 128, type: 'static', tileKey: 'platform_fud' },
    { id: 'boss_right', x: 4650, y: 320, width: 96, type: 'static', tileKey: 'platform_fud' },
  ],

  enemies: [
    // Fear Aliens (predictable patrol, red)
    { id: 'fear_1', type: 'fear_alien', x: 550, y: 355,
      movement: { type: 'horizontal_patrol', minX: 500, maxX: 680, speed: 70 } },
    { id: 'fear_2', type: 'fear_alien', x: 800, y: 295,
      movement: { type: 'horizontal_patrol', minX: 750, maxX: 860, speed: 80 } },
    { id: 'fear_3', type: 'fear_alien', x: 1150, y: 395,
      movement: { type: 'horizontal_patrol', minX: 1100, maxX: 1320, speed: 75 } },

    // Uncertainty Aliens (erratic movement, yellow)
    { id: 'unc_1', type: 'uncertainty_alien', x: 1500, y: 355,
      movement: { type: 'erratic', baseSpeed: 90, changeInterval: 800 } },
    { id: 'unc_2', type: 'uncertainty_alien', x: 1700, y: 275,
      movement: { type: 'erratic', baseSpeed: 100, changeInterval: 600 } },
    { id: 'unc_3', type: 'uncertainty_alien', x: 1900, y: 215,
      movement: { type: 'erratic', baseSpeed: 85, changeInterval: 1000 } },
    { id: 'unc_4', type: 'uncertainty_alien', x: 2050, y: 295,
      movement: { type: 'erratic', baseSpeed: 95, changeInterval: 700 } },

    // Doubt Aliens (stationary shooters, purple)
    { id: 'doubt_1', type: 'doubt_alien', x: 2450, y: 320,
      movement: { type: 'stationary' }, shootInterval: 2000 },
    { id: 'doubt_2', type: 'doubt_alien', x: 2700, y: 250,
      movement: { type: 'stationary' }, shootInterval: 1800 },
    { id: 'doubt_3', type: 'doubt_alien', x: 2900, y: 190,
      movement: { type: 'stationary' }, shootInterval: 2200 },
    { id: 'doubt_4', type: 'doubt_alien', x: 3100, y: 270,
      movement: { type: 'stationary' }, shootInterval: 1600 },

    // Final approach enemies
    { id: 'final_fear', type: 'fear_alien', x: 3500, y: 325,
      movement: { type: 'horizontal_patrol', minX: 3450, maxX: 3560, speed: 90 } },
    { id: 'final_unc', type: 'uncertainty_alien', x: 3700, y: 255,
      movement: { type: 'erratic', baseSpeed: 80, changeInterval: 900 } },
  ],

  hazards: [
    // Pits
    { id: 'pit_1', type: 'pit', x: 300, y: 420, width: 200, height: 50, properties: {} },
    { id: 'pit_2', type: 'pit', x: 1350, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_3', type: 'pit', x: 2350, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_4', type: 'pit', x: 3400, y: 420, width: 50, height: 50, properties: {} },
    { id: 'pit_5', type: 'pit', x: 4130, y: 420, width: 70, height: 50, properties: {} },

    // Doubt Fog zones (obscure visibility)
    { id: 'fog_1', type: 'doubt_fog', x: 2500, y: 200, width: 150, height: 200,
      properties: { fogOpacity: 0.7 } },
    { id: 'fog_2', type: 'doubt_fog', x: 2850, y: 150, width: 120, height: 180,
      properties: { fogOpacity: 0.6 } },
    { id: 'fog_3', type: 'doubt_fog', x: 3500, y: 200, width: 100, height: 150,
      properties: { fogOpacity: 0.5 } },

    // Fear Zones (slow movement)
    { id: 'fear_zone_1', type: 'fear_zone', x: 800, y: 260, width: 200, height: 160,
      properties: { slowPercent: 30 } },
    { id: 'fear_zone_2', type: 'fear_zone', x: 1700, y: 180, width: 180, height: 140,
      properties: { slowPercent: 30 } },
    { id: 'fear_zone_3', type: 'fear_zone', x: 3650, y: 220, width: 150, height: 130,
      properties: { slowPercent: 30 } },
  ],

  collectibles: [
    // AI Tokens - lots more in final level
    { id: 'token_1', type: 'ai_token', x: 100, y: 380 },
    { id: 'token_2', type: 'ai_token', x: 250, y: 320 },
    { id: 'token_3', type: 'ai_token', x: 400, y: 260 },
    { id: 'token_4', type: 'ai_token', x: 600, y: 340 },
    { id: 'token_5', type: 'ai_token', x: 800, y: 280 },
    { id: 'token_6', type: 'ai_token', x: 1000, y: 220 },
    { id: 'token_7', type: 'ai_token', x: 1200, y: 380 },
    { id: 'token_8', type: 'ai_token', x: 1300, y: 300 },
    { id: 'token_9', type: 'ai_token', x: 1500, y: 340 },
    { id: 'token_10', type: 'ai_token', x: 1700, y: 260 },
    { id: 'token_11', type: 'ai_token', x: 1900, y: 200 },
    { id: 'token_12', type: 'ai_token', x: 2050, y: 280 },
    { id: 'token_13', type: 'ai_token', x: 2250, y: 380 },
    { id: 'token_14', type: 'ai_token', x: 2500, y: 310 },
    { id: 'token_15', type: 'ai_token', x: 2700, y: 240 },
    { id: 'token_16', type: 'ai_token', x: 2900, y: 180 },
    { id: 'token_17', type: 'ai_token', x: 3100, y: 260 },
    { id: 'token_18', type: 'ai_token', x: 3300, y: 380 },
    { id: 'token_19', type: 'ai_token', x: 3500, y: 310 },
    { id: 'token_20', type: 'ai_token', x: 3700, y: 240 },
    { id: 'token_21', type: 'ai_token', x: 3900, y: 310 },
    { id: 'token_22', type: 'ai_token', x: 4050, y: 380 },
    // Boss arena tokens
    { id: 'token_23', type: 'ai_token', x: 4300, y: 280 },
    { id: 'token_24', type: 'ai_token', x: 4500, y: 240 },
    { id: 'token_25', type: 'ai_token', x: 4700, y: 280 },

    // Health pickups (more frequent due to difficulty)
    { id: 'heart_1', type: 'health_heart', x: 900, y: 220 },
    { id: 'heart_2', type: 'health_heart', x: 1850, y: 200 },
    { id: 'heart_3', type: 'health_heart', x: 2750, y: 240 },
    { id: 'heart_4', type: 'health_heart', x: 4000, y: 380 },
  ],

  checkpoints: [
    { id: 'cp_1', x: 1250, y: 386, order: 1 },
    { id: 'cp_2', x: 3270, y: 386, order: 2 },
    { id: 'cp_boss', x: 4050, y: 386, order: 3 }, // Pre-boss checkpoint
  ],

  powerups: [
    { id: 'shield_1', type: 'shield', x: 1000, y: 220 },
    { id: 'rapidfire_1', type: 'rapid_fire', x: 2600, y: 240 },
    { id: 'shield_2', type: 'shield', x: 3750, y: 240 },
    // Boss arena has rapid fire for the fight
    { id: 'rapidfire_boss', type: 'rapid_fire', x: 4400, y: 380 },
  ],

  exit: {
    x: 4750,
    y: 350,
    width: 48,
    height: 80,
    type: 'boss_arena',
  },

  boss: {
    type: 'giant_fud',
    spawnX: 4600,
    spawnY: 300,
    arenaMinX: 4200,
    arenaMaxX: 4800,
    health: 5,
    attacks: [
      {
        type: 'projectile',
        cooldown: 2000,
        damage: 1,
        properties: {
          projectileCount: 3,
          projectileSpeed: 250,
        },
      },
      {
        type: 'ground_pound',
        cooldown: 3500,
        damage: 1,
        properties: {
          shockwaveWidth: 120,
          shockwaveSpeed: 350,
        },
      },
    ],
  },
};
