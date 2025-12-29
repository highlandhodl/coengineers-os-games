/**
 * BootScene
 * Handles asset preloading for the HODL Tetris game.
 * Creates tetromino textures and loads audio.
 */

import Phaser from 'phaser';
import { THEME, GRID_CONFIG, TETROMINO_COLORS } from '../config';
import type { TetrominoType } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Create loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading text with brand color
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'LOADING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.primary,
    });
    loadingText.setOrigin(0.5);

    // Progress bar background
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 20, 0x292524);
    progressBarBg.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));

    // Progress bar fill
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, parseInt(THEME.primary.replace('#', ''), 16));
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Load UI assets
    this.load.image('btn_pause', '/assets/ui/menu_buttons/pause-orange.png');

    // Load audio assets
    this.load.audio('sfx_move', '/assets/audio/sfx/ui/menu_select.mp3');
    this.load.audio('sfx_rotate', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_lock', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_line_clear', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_tetris', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_level_up', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_game_over', '/assets/audio/sfx/player/death.mp3');
    this.load.audio('music_background', '/assets/audio/music/level_01.mp3');
  }

  create(): void {
    // Generate tetromino block textures programmatically
    this.createBlockTextures();
    // Create ghost piece textures
    this.createGhostTextures();
    // Create grid texture
    this.createGridTexture();
    // Create UI textures
    this.createUITextures();

    // Transition to MainScene
    this.scene.start('MainScene');
  }

  private createBlockTextures(): void {
    const size = GRID_CONFIG.cellSize - 2;
    const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

    for (const type of types) {
      const color = parseInt(TETROMINO_COLORS[type].replace('#', ''), 16);
      const darkerColor = this.darkenColor(color, 0.3);
      const lighterColor = this.lightenColor(color, 0.3);

      const graphics = this.make.graphics({});

      // Shadow/darker edge
      graphics.fillStyle(darkerColor);
      graphics.fillRoundedRect(2, 2, size - 2, size - 2, 3);

      // Main block
      graphics.fillStyle(color);
      graphics.fillRoundedRect(0, 0, size - 2, size - 2, 3);

      // Highlight
      graphics.fillStyle(lighterColor, 0.5);
      graphics.fillRoundedRect(2, 2, size - 8, size - 8, 2);

      graphics.generateTexture(`block_${type}`, size, size);
      graphics.destroy();
    }

    // Create locked block texture (for pieces on the playfield)
    for (const type of types) {
      const color = parseInt(TETROMINO_COLORS[type].replace('#', ''), 16);
      const darkerColor = this.darkenColor(color, 0.4);

      const graphics = this.make.graphics({});

      // Darker for locked pieces
      graphics.fillStyle(darkerColor);
      graphics.fillRoundedRect(1, 1, size - 2, size - 2, 3);

      graphics.fillStyle(color, 0.7);
      graphics.fillRoundedRect(0, 0, size - 2, size - 2, 3);

      graphics.generateTexture(`block_locked_${type}`, size, size);
      graphics.destroy();
    }
  }

  private createGhostTextures(): void {
    const size = GRID_CONFIG.cellSize - 2;
    const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

    for (const type of types) {
      const color = parseInt(TETROMINO_COLORS[type].replace('#', ''), 16);

      const graphics = this.make.graphics({});

      // Ghost piece - outline only
      graphics.lineStyle(2, color, 0.5);
      graphics.strokeRoundedRect(1, 1, size - 4, size - 4, 2);

      graphics.generateTexture(`ghost_${type}`, size, size);
      graphics.destroy();
    }
  }

  private createGridTexture(): void {
    const width = GRID_CONFIG.cols * GRID_CONFIG.cellSize;
    const height = GRID_CONFIG.rows * GRID_CONFIG.cellSize;
    const gridColor = parseInt(THEME.grid.replace('#', ''), 16);

    const graphics = this.make.graphics({});

    // Draw grid lines
    graphics.lineStyle(1, gridColor, 0.3);

    // Vertical lines
    for (let x = 0; x <= GRID_CONFIG.cols; x++) {
      graphics.moveTo(x * GRID_CONFIG.cellSize, 0);
      graphics.lineTo(x * GRID_CONFIG.cellSize, height);
    }

    // Horizontal lines
    for (let y = 0; y <= GRID_CONFIG.rows; y++) {
      graphics.moveTo(0, y * GRID_CONFIG.cellSize);
      graphics.lineTo(width, y * GRID_CONFIG.cellSize);
    }

    graphics.strokePath();

    // Border
    graphics.lineStyle(2, parseInt(THEME.primary.replace('#', ''), 16), 1);
    graphics.strokeRect(0, 0, width, height);

    graphics.generateTexture('playfield_grid', width, height);
    graphics.destroy();
  }

  private createUITextures(): void {
    // Create small preview grid background
    const previewSize = 4 * GRID_CONFIG.cellSize;
    const bgColor = parseInt(THEME.background.replace('#', ''), 16);
    const borderColor = parseInt(THEME.grid.replace('#', ''), 16);

    const graphics = this.make.graphics({});
    graphics.fillStyle(bgColor, 0.8);
    graphics.fillRoundedRect(0, 0, previewSize, previewSize, 4);
    graphics.lineStyle(2, borderColor, 0.6);
    graphics.strokeRoundedRect(0, 0, previewSize, previewSize, 4);
    graphics.generateTexture('preview_bg', previewSize, previewSize);
    graphics.destroy();
  }

  private darkenColor(color: number, amount: number): number {
    const r = Math.max(0, ((color >> 16) & 0xFF) * (1 - amount));
    const g = Math.max(0, ((color >> 8) & 0xFF) * (1 - amount));
    const b = Math.max(0, (color & 0xFF) * (1 - amount));
    return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
  }

  private lightenColor(color: number, amount: number): number {
    const r = Math.min(255, ((color >> 16) & 0xFF) + (255 - ((color >> 16) & 0xFF)) * amount);
    const g = Math.min(255, ((color >> 8) & 0xFF) + (255 - ((color >> 8) & 0xFF)) * amount);
    const b = Math.min(255, (color & 0xFF) + (255 - (color & 0xFF)) * amount);
    return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
  }
}
