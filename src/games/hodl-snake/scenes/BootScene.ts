/**
 * BootScene
 * Handles asset preloading for the Hodl Snake game.
 * Uses actual Hodl (honeybadger) sprites and prompt collectibles.
 */

import Phaser from 'phaser';
import { THEME, GRID_CONFIG } from '../config';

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

    // Progress bar background with brand colors
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 20, 0x292524);
    progressBarBg.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));

    // Progress bar fill with bitcoin orange
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, parseInt(THEME.primary.replace('#', ''), 16));
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Load UI assets
    this.load.image('btn_pause', '/assets/ui/menu_buttons/pause-orange.png');

    // Load Hodl (honeybadger) sprites
    this.load.image('hodl_idle', '/assets/characters/heroes/honeybadger/honeybadger_01_idle.png');
    this.load.image('hodl_idle2', '/assets/characters/heroes/honeybadger/honeybadger_02_idle2.png');
    this.load.image('hodl_walk1', '/assets/characters/heroes/honeybadger/honeybadger_05_walk1.png');
    this.load.image('hodl_walk2', '/assets/characters/heroes/honeybadger/honeybadger_06_walk2.png');
    this.load.image('hodl_attack', '/assets/characters/heroes/honeybadger/honeybadger_09_attack1.png');
    this.load.image('hodl_death', '/assets/characters/heroes/honeybadger/honeybadger_20_death.png');
    this.load.image('hodl_knockdown', '/assets/characters/heroes/honeybadger/honeybadger_19_knockdown.png');

    // Load prompt collectible sprites
    this.load.image('prompt_idle', '/assets/items/prompts/prompt_01_idle.png');
    this.load.image('prompt_sparkle', '/assets/items/prompts/prompt_05_sparkle1.png');
    this.load.image('prompt_glow', '/assets/items/prompts/prompt_09_glow1.png');

    // Load audio assets
    this.load.audio('sfx_prompt_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_golden_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_speed_increase', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_death', '/assets/audio/sfx/player/death.mp3');
    this.load.audio('sfx_victory', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('music_background', '/assets/audio/music/level_01.mp3');
  }

  create(): void {
    // Generate body segment textures programmatically (no sprites for these)
    this.createBodySegmentTextures();
    // Create code symbol textures (6 symbols × 2 types = 12 textures)
    this.createSymbolTextures();
    // Create glow/particle textures for effects
    this.createGlowTextures();

    // Transition to MainScene
    this.scene.start('MainScene');
  }

  private createBodySegmentTextures(): void {
    const size = GRID_CONFIG.cellSize - 6;
    const primaryColor = parseInt(THEME.primary.replace('#', ''), 16);
    const darkOrange = 0xd97706;
    const lightOrange = 0xfbbf24;

    // Body segment with gradient effect
    const bodyGraphics = this.make.graphics({});

    // Shadow
    bodyGraphics.fillStyle(darkOrange);
    bodyGraphics.fillRoundedRect(2, 2, size - 2, size - 2, 6);

    // Main body
    bodyGraphics.fillStyle(primaryColor);
    bodyGraphics.fillRoundedRect(0, 0, size - 2, size - 2, 6);

    // Highlight
    bodyGraphics.fillStyle(lightOrange, 0.4);
    bodyGraphics.fillRoundedRect(2, 2, size - 8, size - 10, 4);

    bodyGraphics.generateTexture('body_segment', size, size);
    bodyGraphics.destroy();

    // Tail segment - slightly smaller and more rounded
    const tailSize = size - 4;
    const tailGraphics = this.make.graphics({});

    tailGraphics.fillStyle(darkOrange);
    tailGraphics.fillRoundedRect(2, 2, tailSize - 2, tailSize - 2, 8);

    tailGraphics.fillStyle(primaryColor, 0.85);
    tailGraphics.fillRoundedRect(0, 0, tailSize - 2, tailSize - 2, 8);

    tailGraphics.generateTexture('tail_segment', tailSize, tailSize);
    tailGraphics.destroy();
  }

  /**
   * Create all 12 code symbol textures (6 symbols × 2 types)
   * Symbols: { }, < >, >_, #, 01, [ ]
   */
  private createSymbolTextures(): void {
    for (let symbolType = 0; symbolType < 6; symbolType++) {
      this.createSymbolTexture(symbolType, 'standard');
      this.createSymbolTexture(symbolType, 'golden');
    }
  }

  private createSymbolTexture(symbolType: number, promptType: 'standard' | 'golden'): void {
    const isGolden = promptType === 'golden';
    const size = isGolden ? GRID_CONFIG.cellSize + 8 : GRID_CONFIG.cellSize + 4;
    const primaryColor = isGolden
      ? parseInt(THEME.golden.replace('#', ''), 16)
      : parseInt(THEME.primary.replace('#', ''), 16);

    const graphics = this.make.graphics({});
    const cx = size / 2;
    const cy = size / 2;

    // Outer glow layers
    if (isGolden) {
      graphics.fillStyle(primaryColor, 0.1);
      graphics.fillCircle(cx, cy, size / 2);
      graphics.fillStyle(primaryColor, 0.2);
      graphics.fillCircle(cx, cy, size / 2 - 3);
      graphics.fillStyle(primaryColor, 0.35);
      graphics.fillCircle(cx, cy, size / 2 - 6);
    } else {
      graphics.fillStyle(primaryColor, 0.12);
      graphics.fillCircle(cx, cy, size / 2);
      graphics.fillStyle(primaryColor, 0.25);
      graphics.fillCircle(cx, cy, size / 2 - 4);
    }

    // Dark background circle for contrast
    graphics.fillStyle(parseInt(THEME.background.replace('#', ''), 16), isGolden ? 0.95 : 0.9);
    graphics.fillCircle(cx, cy, size / 2 - (isGolden ? 10 : 8));

    // Set stroke style for symbol
    const strokeWidth = isGolden ? 3.5 : 2.5;
    graphics.lineStyle(strokeWidth, primaryColor, 1.0);

    // Draw the specific symbol
    this.drawSymbol(graphics, symbolType, cx, cy, size);

    // Add sparkle accents for golden
    if (isGolden) {
      graphics.fillStyle(0xffffff, 0.7);
      graphics.fillCircle(cx + size / 4, cy - size / 5, 2);
      graphics.fillCircle(cx - size / 5, cy + size / 4, 1.5);
    }

    const textureKey = `prompt_${promptType}_${symbolType}`;
    graphics.generateTexture(textureKey, size, size);
    graphics.destroy();
  }

  private drawSymbol(
    graphics: Phaser.GameObjects.Graphics,
    symbolType: number,
    cx: number,
    cy: number,
    size: number
  ): void {
    const scale = size / 34; // Normalize to base design size

    switch (symbolType) {
      case 0:
        this.drawCurlyBraces(graphics, cx, cy, scale);
        break;
      case 1:
        this.drawAngleBrackets(graphics, cx, cy, scale);
        break;
      case 2:
        this.drawTerminalCursor(graphics, cx, cy, scale);
        break;
      case 3:
        this.drawHash(graphics, cx, cy, scale);
        break;
      case 4:
        this.drawBinary(graphics, cx, cy, scale);
        break;
      case 5:
        this.drawBrackets(graphics, cx, cy, scale);
        break;
    }
  }

  // Symbol 0: Curly braces { }
  private drawCurlyBraces(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const offsetX = 7 * scale;
    const curveR = 3 * scale;
    const height = 12 * scale;

    // Left brace {
    graphics.beginPath();
    graphics.arc(cx - offsetX + curveR, cy - height + curveR, curveR, Math.PI, Math.PI * 1.5);
    graphics.lineTo(cx - offsetX, cy - curveR);
    graphics.arc(cx - offsetX - curveR, cy - curveR, curveR, 0, Math.PI / 2);
    graphics.arc(cx - offsetX - curveR, cy + curveR, curveR, -Math.PI / 2, 0);
    graphics.lineTo(cx - offsetX, cy + height - curveR);
    graphics.arc(cx - offsetX + curveR, cy + height - curveR, curveR, Math.PI / 2, Math.PI);
    graphics.strokePath();

    // Right brace }
    graphics.beginPath();
    graphics.arc(cx + offsetX - curveR, cy - height + curveR, curveR, -Math.PI / 2, 0);
    graphics.lineTo(cx + offsetX, cy - curveR);
    graphics.arc(cx + offsetX + curveR, cy - curveR, curveR, Math.PI, Math.PI / 2, true);
    graphics.arc(cx + offsetX + curveR, cy + curveR, curveR, -Math.PI / 2, Math.PI, true);
    graphics.lineTo(cx + offsetX, cy + height - curveR);
    graphics.arc(cx + offsetX - curveR, cy + height - curveR, curveR, 0, Math.PI / 2);
    graphics.strokePath();
  }

  // Symbol 1: Angle brackets < >
  private drawAngleBrackets(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const offsetX = 8 * scale;
    const width = 5 * scale;
    const height = 8 * scale;

    // Left chevron <
    graphics.beginPath();
    graphics.moveTo(cx - offsetX + width, cy - height);
    graphics.lineTo(cx - offsetX, cy);
    graphics.lineTo(cx - offsetX + width, cy + height);
    graphics.strokePath();

    // Right chevron >
    graphics.beginPath();
    graphics.moveTo(cx + offsetX - width, cy - height);
    graphics.lineTo(cx + offsetX, cy);
    graphics.lineTo(cx + offsetX - width, cy + height);
    graphics.strokePath();
  }

  // Symbol 2: Terminal cursor >_
  private drawTerminalCursor(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const chevronX = -4 * scale;
    const underscoreX = 4 * scale;
    const height = 6 * scale;

    // Chevron >
    graphics.beginPath();
    graphics.moveTo(cx + chevronX - 4 * scale, cy - height);
    graphics.lineTo(cx + chevronX + 3 * scale, cy);
    graphics.lineTo(cx + chevronX - 4 * scale, cy + height);
    graphics.strokePath();

    // Underscore _
    graphics.beginPath();
    graphics.moveTo(cx + underscoreX, cy + height);
    graphics.lineTo(cx + underscoreX + 8 * scale, cy + height);
    graphics.strokePath();
  }

  // Symbol 3: Hash #
  private drawHash(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const spacing = 4 * scale;
    const length = 10 * scale;
    const slant = 2 * scale;

    // Vertical lines (slightly slanted)
    graphics.beginPath();
    graphics.moveTo(cx - spacing + slant, cy - length);
    graphics.lineTo(cx - spacing - slant, cy + length);
    graphics.strokePath();

    graphics.beginPath();
    graphics.moveTo(cx + spacing + slant, cy - length);
    graphics.lineTo(cx + spacing - slant, cy + length);
    graphics.strokePath();

    // Horizontal lines
    graphics.beginPath();
    graphics.moveTo(cx - length, cy - spacing);
    graphics.lineTo(cx + length, cy - spacing);
    graphics.strokePath();

    graphics.beginPath();
    graphics.moveTo(cx - length, cy + spacing);
    graphics.lineTo(cx + length, cy + spacing);
    graphics.strokePath();
  }

  // Symbol 4: Binary 01
  private drawBinary(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const spacing = 6 * scale;
    const radius = 5 * scale;

    // Zero (circle outline)
    graphics.beginPath();
    graphics.arc(cx - spacing, cy, radius, 0, Math.PI * 2);
    graphics.strokePath();

    // One (vertical line with serifs)
    const oneX = cx + spacing;
    const height = 7 * scale;
    const serifW = 3 * scale;

    graphics.beginPath();
    // Top serif
    graphics.moveTo(oneX - serifW, cy - height + 2 * scale);
    graphics.lineTo(oneX, cy - height);
    // Vertical line
    graphics.lineTo(oneX, cy + height);
    graphics.strokePath();

    // Bottom serif
    graphics.beginPath();
    graphics.moveTo(oneX - serifW, cy + height);
    graphics.lineTo(oneX + serifW, cy + height);
    graphics.strokePath();
  }

  // Symbol 5: Square brackets [ ]
  private drawBrackets(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    scale: number
  ): void {
    const offsetX = 8 * scale;
    const width = 4 * scale;
    const height = 10 * scale;

    // Left bracket [
    graphics.beginPath();
    graphics.moveTo(cx - offsetX + width, cy - height);
    graphics.lineTo(cx - offsetX, cy - height);
    graphics.lineTo(cx - offsetX, cy + height);
    graphics.lineTo(cx - offsetX + width, cy + height);
    graphics.strokePath();

    // Right bracket ]
    graphics.beginPath();
    graphics.moveTo(cx + offsetX - width, cy - height);
    graphics.lineTo(cx + offsetX, cy - height);
    graphics.lineTo(cx + offsetX, cy + height);
    graphics.lineTo(cx + offsetX - width, cy + height);
    graphics.strokePath();
  }

  private createGlowTextures(): void {
    // Orange glow particle for standard prompts
    const glowSize = 16;
    const primaryColor = parseInt(THEME.primary.replace('#', ''), 16);

    const orangeGlow = this.make.graphics({});
    orangeGlow.fillStyle(primaryColor, 0.8);
    orangeGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 2);
    orangeGlow.fillStyle(0xfbbf24, 0.6);
    orangeGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 3);
    orangeGlow.fillStyle(0xfef3c7, 0.4);
    orangeGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 5);
    orangeGlow.generateTexture('particle_orange', glowSize, glowSize);
    orangeGlow.destroy();

    // Golden sparkle particle
    const goldenColor = parseInt(THEME.golden.replace('#', ''), 16);
    const goldGlow = this.make.graphics({});
    goldGlow.fillStyle(goldenColor, 0.9);
    goldGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 2);
    goldGlow.fillStyle(0xfef3c7, 0.7);
    goldGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 3);
    goldGlow.fillStyle(0xffffff, 0.5);
    goldGlow.fillCircle(glowSize / 2, glowSize / 2, glowSize / 5);
    goldGlow.generateTexture('particle_gold', glowSize, glowSize);
    goldGlow.destroy();

    // Code symbol particles (small floating symbols)
    const symbolSize = 12;
    const numSymbols = 6;
    for (let i = 0; i < numSymbols; i++) {
      const symGraphics = this.make.graphics({});
      symGraphics.fillStyle(primaryColor, 0.9);
      symGraphics.fillRoundedRect(0, 0, symbolSize, symbolSize, 2);
      symGraphics.generateTexture(`code_symbol_${i}`, symbolSize, symbolSize);
      symGraphics.destroy();
    }
  }
}
