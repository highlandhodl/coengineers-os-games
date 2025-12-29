/**
 * BootScene
 * Handles asset preloading for the FUD Invaders game.
 */

import Phaser from 'phaser';
import { THEME, PROJECTILE_CONFIG } from '../config';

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
    progressBarBg.setStrokeStyle(2, 0xf7931a);

    // Progress bar fill with bitcoin orange
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, 0xf7931a);
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Load Hodl (honeybadger) character sprites
    this.load.image('hodl_idle', '/assets/characters/heroes/honeybadger/honeybadger_01_idle.png');
    this.load.image('hodl_idle2', '/assets/characters/heroes/honeybadger/honeybadger_02_idle2.png');
    this.load.image('hodl_attack', '/assets/characters/heroes/honeybadger/honeybadger_09_attack1.png');
    this.load.image('hodl_knockdown', '/assets/characters/heroes/honeybadger/honeybadger_19_knockdown.png');

    // FUD enemy sprites are generated procedurally in create()

    // Load powerup sprites (prompt items with sparkle effects)
    this.load.image('powerup_base', '/assets/items/prompts/prompt_01_idle.png');
    this.load.image('powerup_sparkle', '/assets/items/prompts/prompt_05_sparkle1.png');
    this.load.image('powerup_glow', '/assets/items/prompts/prompt_09_glow1.png');

    // Load UI assets
    this.load.image('btn_pause', '/assets/ui/menu_buttons/pause-orange.png');

    // Load audio assets from the shared assets folder
    this.load.audio('sfx_shoot', '/assets/audio/sfx/player/attack.mp3');
    this.load.audio('sfx_alien_hit', '/assets/audio/sfx/enemies/defeat.mp3');
    this.load.audio('sfx_player_hit', '/assets/audio/sfx/player/damage.mp3');
    this.load.audio('sfx_powerup_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_powerup_expire', '/assets/audio/sfx/ui/pause.mp3');
    this.load.audio('sfx_alien_shoot', '/assets/audio/sfx/enemies/attack.mp3');
    this.load.audio('sfx_level_complete', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_game_win', '/assets/audio/music/victory.mp3');
    this.load.audio('sfx_game_lose', '/assets/audio/music/game_over.mp3');
    this.load.audio('music_background', '/assets/audio/music/level_01.mp3');
  }

  create(): void {
    // Generate projectile textures (still need simple shapes for bullets)
    this.createProjectileTextures();

    // Generate mobile control textures
    this.createMobileControlTextures();

    // Generate procedural FUD alien textures
    this.createAlienTextures();

    // Transition to MainScene
    this.scene.start('MainScene');
  }

  private createAlienTextures(): void {
    const size = 48; // Base size for alien sprites
    const halfSize = size / 2;

    // === FEAR ALIEN (Red) - Aggressive Diamond Shape ===
    this.createFearAlien(size, halfSize, false);
    this.createFearAlien(size, halfSize, true); // idle2 variant

    // === UNCERTAINTY ALIEN (Yellow) - Wobbly Octagon ===
    this.createUncertaintyAlien(size, halfSize, false);
    this.createUncertaintyAlien(size, halfSize, true); // idle2 variant

    // === DOUBT ALIEN (Purple) - Angular Hexagon ===
    this.createDoubtAlien(size, halfSize, false);
    this.createDoubtAlien(size, halfSize, true); // idle2 variant

    // === DEATH ANIMATION FRAMES ===
    this.createDeathFrames(size, halfSize);
  }

  private createFearAlien(size: number, halfSize: number, isIdle2: boolean): void {
    const g = this.make.graphics({});
    const textureName = isIdle2 ? 'fud_fear_idle2' : 'fud_fear_idle';

    // Main body - aggressive diamond with sharp edges
    const bodyColor = 0xef4444; // Red
    const darkColor = 0xb91c1c; // Darker red
    const highlightColor = 0xfca5a5; // Light red

    // Outer diamond shape
    g.fillStyle(bodyColor, 1);
    g.beginPath();
    g.moveTo(halfSize, 4); // Top
    g.lineTo(size - 4, halfSize); // Right
    g.lineTo(halfSize, size - 4); // Bottom
    g.lineTo(4, halfSize); // Left
    g.closePath();
    g.fillPath();

    // Inner diamond (darker)
    g.fillStyle(darkColor, 1);
    g.beginPath();
    g.moveTo(halfSize, 10);
    g.lineTo(size - 10, halfSize);
    g.lineTo(halfSize, size - 10);
    g.lineTo(10, halfSize);
    g.closePath();
    g.fillPath();

    // Angry eyes (two diagonal slashes)
    g.fillStyle(highlightColor, 1);
    const eyeOffset = isIdle2 ? 2 : 0; // Slight animation offset
    // Left eye - angry slash
    g.fillTriangle(
      14 + eyeOffset, halfSize - 8,
      20 + eyeOffset, halfSize - 4,
      14 + eyeOffset, halfSize - 2
    );
    // Right eye - angry slash
    g.fillTriangle(
      size - 14 - eyeOffset, halfSize - 8,
      size - 20 - eyeOffset, halfSize - 4,
      size - 14 - eyeOffset, halfSize - 2
    );

    // Mouth - angry jagged line
    g.lineStyle(2, highlightColor, 1);
    g.beginPath();
    g.moveTo(16, halfSize + 6);
    g.lineTo(halfSize - 4, halfSize + 10);
    g.lineTo(halfSize, halfSize + 4);
    g.lineTo(halfSize + 4, halfSize + 10);
    g.lineTo(size - 16, halfSize + 6);
    g.strokePath();

    // Edge glow
    g.lineStyle(2, 0xff6b6b, 0.6);
    g.beginPath();
    g.moveTo(halfSize, 4);
    g.lineTo(size - 4, halfSize);
    g.lineTo(halfSize, size - 4);
    g.lineTo(4, halfSize);
    g.closePath();
    g.strokePath();

    g.generateTexture(textureName, size, size);
    g.destroy();
  }

  private createUncertaintyAlien(size: number, halfSize: number, isIdle2: boolean): void {
    const g = this.make.graphics({});
    const textureName = isIdle2 ? 'fud_uncertainty_idle2' : 'fud_uncertainty_idle';

    const bodyColor = 0xeab308; // Yellow
    const darkColor = 0xa16207; // Darker yellow/orange
    const highlightColor = 0xfde047; // Light yellow

    // Outer octagon (wobbly feel)
    const wobble = isIdle2 ? 2 : 0;
    g.fillStyle(bodyColor, 1);
    g.beginPath();
    g.moveTo(halfSize - 10, 4 + wobble);
    g.lineTo(halfSize + 10, 4 - wobble);
    g.lineTo(size - 4 + wobble, halfSize - 10);
    g.lineTo(size - 4 - wobble, halfSize + 10);
    g.lineTo(halfSize + 10, size - 4 - wobble);
    g.lineTo(halfSize - 10, size - 4 + wobble);
    g.lineTo(4 - wobble, halfSize + 10);
    g.lineTo(4 + wobble, halfSize - 10);
    g.closePath();
    g.fillPath();

    // Inner circle (darker, represents uncertainty/confusion)
    g.fillStyle(darkColor, 1);
    g.fillCircle(halfSize, halfSize, 14);

    // Swirling pattern inside (confusion)
    g.lineStyle(2, highlightColor, 0.8);
    const spiralOffset = isIdle2 ? 0.3 : 0;
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2 / 3) + spiralOffset;
      const x1 = halfSize + Math.cos(angle) * 5;
      const y1 = halfSize + Math.sin(angle) * 5;
      const x2 = halfSize + Math.cos(angle + 0.5) * 10;
      const y2 = halfSize + Math.sin(angle + 0.5) * 10;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
    }

    // Worried eyes (round, wide)
    g.fillStyle(highlightColor, 1);
    g.fillCircle(halfSize - 8, halfSize - 4, 4);
    g.fillCircle(halfSize + 8, halfSize - 4, 4);
    // Pupils (looking around nervously)
    const pupilOffset = isIdle2 ? 1 : -1;
    g.fillStyle(darkColor, 1);
    g.fillCircle(halfSize - 8 + pupilOffset, halfSize - 4, 2);
    g.fillCircle(halfSize + 8 + pupilOffset, halfSize - 4, 2);

    // Wavy mouth (uncertain expression)
    g.lineStyle(2, highlightColor, 1);
    g.beginPath();
    g.moveTo(halfSize - 8, halfSize + 8);
    g.lineTo(halfSize - 4, halfSize + 6);
    g.lineTo(halfSize, halfSize + 10);
    g.lineTo(halfSize + 4, halfSize + 6);
    g.lineTo(halfSize + 8, halfSize + 8);
    g.strokePath();

    // Edge glow
    g.lineStyle(2, 0xfacc15, 0.5);
    g.strokeCircle(halfSize, halfSize, halfSize - 4);

    g.generateTexture(textureName, size, size);
    g.destroy();
  }

  private createDoubtAlien(size: number, halfSize: number, isIdle2: boolean): void {
    const g = this.make.graphics({});
    const textureName = isIdle2 ? 'fud_doubt_idle2' : 'fud_doubt_idle';

    const bodyColor = 0x8b5cf6; // Purple
    const darkColor = 0x6d28d9; // Darker purple
    const highlightColor = 0xc4b5fd; // Light purple

    // Hexagon body with pointed top
    const pointOffset = isIdle2 ? -2 : 0;
    g.fillStyle(bodyColor, 1);
    g.beginPath();
    g.moveTo(halfSize, 2 + pointOffset); // Pointed top
    g.lineTo(size - 6, halfSize - 12);
    g.lineTo(size - 6, halfSize + 12);
    g.lineTo(halfSize, size - 6);
    g.lineTo(6, halfSize + 12);
    g.lineTo(6, halfSize - 12);
    g.closePath();
    g.fillPath();

    // Inner hexagon (darker)
    g.fillStyle(darkColor, 1);
    g.beginPath();
    g.moveTo(halfSize, 10 + pointOffset);
    g.lineTo(size - 12, halfSize - 8);
    g.lineTo(size - 12, halfSize + 8);
    g.lineTo(halfSize, size - 12);
    g.lineTo(12, halfSize + 8);
    g.lineTo(12, halfSize - 8);
    g.closePath();
    g.fillPath();

    // Skeptical eyes (one raised eyebrow effect)
    g.fillStyle(highlightColor, 1);
    // Left eye - normal
    g.fillCircle(halfSize - 8, halfSize - 2, 4);
    // Right eye - squinted (skeptical)
    g.fillEllipse(halfSize + 8, halfSize - 2 + (isIdle2 ? 1 : 0), 4, 2);

    // Raised eyebrow on right side
    g.lineStyle(2, highlightColor, 1);
    g.beginPath();
    g.moveTo(halfSize + 4, halfSize - 8 - (isIdle2 ? 1 : 0));
    g.lineTo(halfSize + 12, halfSize - 10 - (isIdle2 ? 1 : 0));
    g.strokePath();

    // Doubtful frown
    g.lineStyle(2, highlightColor, 1);
    g.beginPath();
    const frownOffset = isIdle2 ? 1 : 0;
    g.moveTo(halfSize - 6, halfSize + 8 + frownOffset);
    g.lineTo(halfSize, halfSize + 6 + frownOffset);
    g.lineTo(halfSize + 6, halfSize + 10 + frownOffset);
    g.strokePath();

    // Question mark hint (subtle)
    g.lineStyle(1, highlightColor, 0.4);
    g.beginPath();
    g.arc(halfSize + 2, halfSize + 16, 3, Math.PI, 0, false);
    g.strokePath();

    // Edge glow
    g.lineStyle(2, 0xa78bfa, 0.5);
    g.beginPath();
    g.moveTo(halfSize, 2 + pointOffset);
    g.lineTo(size - 6, halfSize - 12);
    g.lineTo(size - 6, halfSize + 12);
    g.lineTo(halfSize, size - 6);
    g.lineTo(6, halfSize + 12);
    g.lineTo(6, halfSize - 12);
    g.closePath();
    g.strokePath();

    g.generateTexture(textureName, size, size);
    g.destroy();
  }

  private createDeathFrames(size: number, halfSize: number): void {
    // Death frame 1 - shape starting to break apart
    const g1 = this.make.graphics({});
    g1.fillStyle(0xffffff, 0.9);
    g1.fillCircle(halfSize, halfSize, 16);
    g1.fillStyle(0xff6b6b, 0.7);
    g1.fillCircle(halfSize - 8, halfSize - 8, 6);
    g1.fillCircle(halfSize + 8, halfSize + 8, 6);
    g1.generateTexture('fud_death1', size, size);
    g1.destroy();

    // Death frame 2 - more scattered
    const g2 = this.make.graphics({});
    g2.fillStyle(0xffffff, 0.7);
    g2.fillCircle(halfSize - 10, halfSize - 10, 8);
    g2.fillCircle(halfSize + 10, halfSize + 10, 8);
    g2.fillStyle(0xff6b6b, 0.5);
    g2.fillCircle(halfSize, halfSize, 6);
    g2.fillCircle(halfSize + 12, halfSize - 8, 4);
    g2.fillCircle(halfSize - 12, halfSize + 8, 4);
    g2.generateTexture('fud_death2', size, size);
    g2.destroy();

    // Death frame 3 - almost gone, scattered particles
    const g3 = this.make.graphics({});
    g3.fillStyle(0xffffff, 0.4);
    g3.fillCircle(halfSize - 14, halfSize - 14, 4);
    g3.fillCircle(halfSize + 14, halfSize + 14, 4);
    g3.fillCircle(halfSize + 14, halfSize - 10, 3);
    g3.fillCircle(halfSize - 14, halfSize + 10, 3);
    g3.fillCircle(halfSize, halfSize, 3);
    g3.generateTexture('fud_death3', size, size);
    g3.destroy();
  }

  private createProjectileTextures(): void {
    // Player projectile (orange rectangle with glow effect)
    const playerProjectileGraphics = this.make.graphics({});
    playerProjectileGraphics.fillStyle(parseInt(PROJECTILE_CONFIG.playerColor.replace('#', ''), 16));
    playerProjectileGraphics.fillRoundedRect(1, 0, PROJECTILE_CONFIG.width - 2, PROJECTILE_CONFIG.height, 2);
    playerProjectileGraphics.fillStyle(0xffffff, 0.5);
    playerProjectileGraphics.fillRoundedRect(2, 2, PROJECTILE_CONFIG.width - 4, 4, 1);
    playerProjectileGraphics.generateTexture('projectile_player', PROJECTILE_CONFIG.width, PROJECTILE_CONFIG.height);
    playerProjectileGraphics.destroy();

    // Alien projectile (purple rectangle with glow effect)
    const alienProjectileGraphics = this.make.graphics({});
    alienProjectileGraphics.fillStyle(parseInt(PROJECTILE_CONFIG.alienColor.replace('#', ''), 16));
    alienProjectileGraphics.fillRoundedRect(1, 0, PROJECTILE_CONFIG.width - 2, PROJECTILE_CONFIG.height, 2);
    alienProjectileGraphics.fillStyle(0xffffff, 0.5);
    alienProjectileGraphics.fillRoundedRect(2, 2, PROJECTILE_CONFIG.width - 4, 4, 1);
    alienProjectileGraphics.generateTexture('projectile_alien', PROJECTILE_CONFIG.width, PROJECTILE_CONFIG.height);
    alienProjectileGraphics.destroy();
  }

  private createMobileControlTextures(): void {
    const btnSize = 56;
    const primaryColor = parseInt(THEME.primary.replace('#', ''), 16);

    // Left button (circle with left arrow)
    const leftGraphics = this.make.graphics({});
    leftGraphics.fillStyle(0x44403c, 0.6);
    leftGraphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    leftGraphics.lineStyle(2, primaryColor, 0.8);
    leftGraphics.strokeCircle(btnSize / 2, btnSize / 2, btnSize / 2 - 2);
    // Left arrow
    leftGraphics.fillStyle(0xfafaf9, 0.8);
    leftGraphics.fillTriangle(
      btnSize / 2 + 8, btnSize / 2 - 12,
      btnSize / 2 + 8, btnSize / 2 + 12,
      btnSize / 2 - 12, btnSize / 2
    );
    leftGraphics.generateTexture('mobile_btn_left', btnSize, btnSize);
    leftGraphics.destroy();

    // Right button (circle with right arrow)
    const rightGraphics = this.make.graphics({});
    rightGraphics.fillStyle(0x44403c, 0.6);
    rightGraphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    rightGraphics.lineStyle(2, primaryColor, 0.8);
    rightGraphics.strokeCircle(btnSize / 2, btnSize / 2, btnSize / 2 - 2);
    // Right arrow
    rightGraphics.fillStyle(0xfafaf9, 0.8);
    rightGraphics.fillTriangle(
      btnSize / 2 - 8, btnSize / 2 - 12,
      btnSize / 2 - 8, btnSize / 2 + 12,
      btnSize / 2 + 12, btnSize / 2
    );
    rightGraphics.generateTexture('mobile_btn_right', btnSize, btnSize);
    rightGraphics.destroy();

    // Fire button (larger circle with orange fill)
    const fireSize = 64;
    const fireGraphics = this.make.graphics({});
    fireGraphics.fillStyle(primaryColor, 0.6);
    fireGraphics.fillCircle(fireSize / 2, fireSize / 2, fireSize / 2);
    fireGraphics.lineStyle(3, 0xfafaf9, 0.8);
    fireGraphics.strokeCircle(fireSize / 2, fireSize / 2, fireSize / 2 - 3);
    // Inner dot
    fireGraphics.fillStyle(0xfafaf9, 0.9);
    fireGraphics.fillCircle(fireSize / 2, fireSize / 2, 8);
    fireGraphics.generateTexture('mobile_btn_fire', fireSize, fireSize);
    fireGraphics.destroy();
  }
}
