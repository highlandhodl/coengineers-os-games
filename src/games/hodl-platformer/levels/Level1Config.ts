/**
 * Level 1 Configuration: Terminal Zone
 * Digital matrix-themed level with green-on-black aesthetics.
 * ~60 seconds, introduces basic platforming mechanics.
 */

import type { LevelConfig } from '../types';

export const LEVEL_1_CONFIG: LevelConfig = {
  id: 1,
  name: 'Terminal Zone',
  theme: 'terminal',
  width: 2400,
  height: 450,
  targetTime: 60,
  playerSpawn: { x: 64, y: 350 },
  musicKey: 'music_level1',

  background: {
    farLayer: 'bg_terminal_far',
    midLayer: 'bg_terminal_mid',
    nearLayer: 'bg_terminal_near',
    parallaxFactors: [0.1, 0.3, 0.6],
    tint: 0x22d3ee, // Cyan tint
  },

  platforms: [
    // Ground platforms (main floor)
    { id: 'ground_1', x: 0, y: 418, width: 400, type: 'ground', tileKey: 'platform_terminal' },
    { id: 'ground_2', x: 500, y: 418, width: 300, type: 'ground', tileKey: 'platform_terminal' },
    { id: 'ground_3', x: 900, y: 418, width: 200, type: 'ground', tileKey: 'platform_terminal' },
    { id: 'ground_4', x: 1200, y: 418, width: 400, type: 'ground', tileKey: 'platform_terminal' },
    { id: 'ground_5', x: 1700, y: 418, width: 300, type: 'ground', tileKey: 'platform_terminal' },
    { id: 'ground_6', x: 2100, y: 418, width: 300, type: 'ground', tileKey: 'platform_terminal' },

    // Floating platforms (ascending path)
    { id: 'float_1', x: 200, y: 340, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'float_2', x: 350, y: 280, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'float_3', x: 500, y: 320, width: 128, type: 'static', tileKey: 'platform_terminal' },
    { id: 'float_4', x: 700, y: 260, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'float_5', x: 850, y: 200, width: 96, type: 'static', tileKey: 'platform_terminal' },

    // Mid-level platforms
    { id: 'mid_1', x: 1000, y: 320, width: 128, type: 'static', tileKey: 'platform_terminal' },
    { id: 'mid_2', x: 1150, y: 280, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'mid_3', x: 1300, y: 240, width: 128, type: 'static', tileKey: 'platform_terminal' },

    // Final section platforms
    { id: 'end_1', x: 1600, y: 300, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'end_2', x: 1750, y: 250, width: 128, type: 'static', tileKey: 'platform_terminal' },
    { id: 'end_3', x: 1950, y: 320, width: 96, type: 'static', tileKey: 'platform_terminal' },
    { id: 'end_4', x: 2100, y: 280, width: 128, type: 'static', tileKey: 'platform_terminal' },
    { id: 'exit_platform', x: 2250, y: 340, width: 128, type: 'static', tileKey: 'platform_terminal' },
  ],

  enemies: [
    // Cursor enemies (horizontal patrol)
    { id: 'cursor_1', type: 'cursor', x: 550, y: 395, movement: { type: 'horizontal_patrol', minX: 500, maxX: 750, speed: 80 } },
    { id: 'cursor_2', type: 'cursor', x: 950, y: 395, movement: { type: 'horizontal_patrol', minX: 900, maxX: 1050, speed: 100 } },
    { id: 'cursor_3', type: 'cursor', x: 1250, y: 395, movement: { type: 'horizontal_patrol', minX: 1200, maxX: 1550, speed: 90 } },
    { id: 'cursor_4', type: 'cursor', x: 1800, y: 395, movement: { type: 'horizontal_patrol', minX: 1700, maxX: 1950, speed: 110 } },

    // Platform cursors
    { id: 'cursor_5', type: 'cursor', x: 700, y: 235, movement: { type: 'horizontal_patrol', minX: 680, maxX: 780, speed: 60 } },
    { id: 'cursor_6', type: 'cursor', x: 1300, y: 215, movement: { type: 'horizontal_patrol', minX: 1280, maxX: 1400, speed: 70 } },
  ],

  hazards: [
    // Command Line Pits (gaps in ground)
    { id: 'pit_1', type: 'pit', x: 400, y: 420, width: 100, height: 50, properties: {} },
    { id: 'pit_2', type: 'pit', x: 800, y: 420, width: 100, height: 50, properties: {} },
    { id: 'pit_3', type: 'pit', x: 1100, y: 420, width: 100, height: 50, properties: {} },
    { id: 'pit_4', type: 'pit', x: 1600, y: 420, width: 100, height: 50, properties: {} },
    { id: 'pit_5', type: 'pit', x: 2000, y: 420, width: 100, height: 50, properties: {} },
    // Note: Cursor barriers removed - they were causing stuck states and confusing deaths
  ],

  collectibles: [
    // AI Tokens scattered throughout
    { id: 'token_1', type: 'ai_token', x: 150, y: 380 },
    { id: 'token_2', type: 'ai_token', x: 250, y: 310 },
    { id: 'token_3', type: 'ai_token', x: 400, y: 250 },
    { id: 'token_4', type: 'ai_token', x: 550, y: 290 },
    { id: 'token_5', type: 'ai_token', x: 750, y: 230 },
    { id: 'token_6', type: 'ai_token', x: 900, y: 170 },
    { id: 'token_7', type: 'ai_token', x: 1050, y: 290 },
    { id: 'token_8', type: 'ai_token', x: 1200, y: 250 },
    { id: 'token_9', type: 'ai_token', x: 1400, y: 210 },
    { id: 'token_10', type: 'ai_token', x: 1650, y: 270 },
    { id: 'token_11', type: 'ai_token', x: 1800, y: 220 },
    { id: 'token_12', type: 'ai_token', x: 2000, y: 290 },
    { id: 'token_13', type: 'ai_token', x: 2150, y: 250 },
    { id: 'token_14', type: 'ai_token', x: 2300, y: 310 },
    { id: 'token_15', type: 'ai_token', x: 2350, y: 380 },

    // Health pickups (strategic placement)
    { id: 'heart_1', type: 'health_heart', x: 650, y: 380 },
    { id: 'heart_2', type: 'health_heart', x: 1550, y: 380 },
  ],

  checkpoints: [
    { id: 'cp_1', x: 1200, y: 386, order: 1 },
  ],

  powerups: [
    { id: 'speedboost_1', type: 'speed_boost', x: 850, y: 168 },
  ],

  exit: {
    x: 2320,
    y: 290,
    width: 48,
    height: 64,
    type: 'portal',
  },
};
