/**
 * BootScene
 * Asset loading and initialization for HODL Kong.
 * Loads all game assets and procedurally generates level elements.
 */

import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, THEME, hexToNumber } from '../config';

export class BootScene extends Phaser.Scene {
  private loadingBar!: Phaser.GameObjects.Rectangle;
  private loadingBarFill!: Phaser.GameObjects.Rectangle;
  private loadingText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Create loading UI
    this.createLoadingUI();

    // Load game assets
    this.loadPlayerAssets();
    this.loadLevelAssets();
    this.loadUIAssets();
    this.loadAudioAssets();
  }

  create(): void {
    // Generate procedural assets for barrels, platforms, etc.
    this.generateProceduralAssets();

    // Create animations
    this.createAnimations();

    // Transition to main menu or game
    this.time.delayedCall(500, () => {
      this.scene.start('MainScene');
    });
  }

  private createLoadingUI(): void {
    const centerX = CANVAS_WIDTH / 2;
    const centerY = CANVAS_HEIGHT / 2;

    // Background
    this.cameras.main.setBackgroundColor(hexToNumber(THEME.background));

    // Loading text
    this.loadingText = this.add.text(centerX, centerY - 40, 'LOADING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.primary,
    });
    this.loadingText.setOrigin(0.5);

    // Loading bar background
    this.loadingBar = this.add.rectangle(centerX, centerY + 10, 300, 20, hexToNumber(THEME.textMuted), 0.3);
    this.loadingBar.setStrokeStyle(2, hexToNumber(THEME.primary));

    // Loading bar fill
    this.loadingBarFill = this.add.rectangle(centerX - 145, centerY + 10, 0, 14, hexToNumber(THEME.primary));
    this.loadingBarFill.setOrigin(0, 0.5);

    // Update loading bar on progress
    this.load.on('progress', (value: number) => {
      this.loadingBarFill.width = 290 * value;
    });

    // Loading complete
    this.load.on('complete', () => {
      this.loadingText.setText('READY!');
    });
  }

  private loadPlayerAssets(): void {
    // Load HODL character sprites from actual honeybadger assets
    const basePath = '/assets/characters/heroes/honeybadger/';

    // Idle animations
    this.load.image('hodl_idle', `${basePath}honeybadger_01_idle.png`);
    this.load.image('hodl_idle2', `${basePath}honeybadger_02_idle2.png`);

    // Walk animations
    this.load.image('hodl_walk1', `${basePath}honeybadger_05_walk1.png`);
    this.load.image('hodl_walk2', `${basePath}honeybadger_06_walk2.png`);
    this.load.image('hodl_walk3', `${basePath}honeybadger_07_walk3.png`);
    this.load.image('hodl_walk4', `${basePath}honeybadger_08_walk4.png`);

    // Jump animations
    this.load.image('hodl_jump1', `${basePath}honeybadger_13_jump1.png`);
    this.load.image('hodl_jump2', `${basePath}honeybadger_14_jump2.png`);

    // Fall and knockdown
    this.load.image('hodl_fall', `${basePath}honeybadger_18_fall.png`);
    this.load.image('hodl_knockdown', `${basePath}honeybadger_19_knockdown.png`);

    // Use walk sprites as climb fallback (no dedicated climb sprites exist)
    this.load.image('hodl_climb1', `${basePath}honeybadger_05_walk1.png`);
    this.load.image('hodl_climb2', `${basePath}honeybadger_07_walk3.png`);

    // Use attack sprites as hammer swing
    this.load.image('hodl_hammer1', `${basePath}honeybadger_09_attack1.png`);
    this.load.image('hodl_hammer2', `${basePath}honeybadger_10_attack2.png`);
  }

  private loadLevelAssets(): void {
    // Giant Ape, captured friend, barrels, etc. don't exist as image files
    // They will be 100% procedurally generated in generateProceduralAssets()
    // No file loads needed here
  }

  private loadUIAssets(): void {
    // Only load UI assets that actually exist
    this.load.image('btn_pause', '/assets/ui/menu_buttons/pause-orange.png');
    // Hearts and mobile controls will be procedurally generated
  }

  private loadAudioAssets(): void {
    // Music - use actual file paths
    this.load.audio('music_level1', '/assets/audio/music/level_01.mp3');
    this.load.audio('music_level2', '/assets/audio/music/level_02.mp3');
    this.load.audio('music_level3', '/assets/audio/music/boss_theme.mp3'); // Reuse boss theme
    this.load.audio('music_level4', '/assets/audio/music/level_01.mp3');   // Reuse level 1
    this.load.audio('music_victory', '/assets/audio/music/victory.mp3');
    this.load.audio('music_gameover', '/assets/audio/music/game_over.mp3');

    // Sound effects - use correct nested paths
    this.load.audio('sfx_jump', '/assets/audio/sfx/player/jump.mp3');
    this.load.audio('sfx_land', '/assets/audio/sfx/player/land.mp3');
    this.load.audio('sfx_death', '/assets/audio/sfx/player/death.mp3');
    this.load.audio('sfx_climb', '/assets/audio/sfx/player/land.mp3');     // Reuse land sound
    this.load.audio('sfx_barrel_spawn', '/assets/audio/sfx/enemies/hit.mp3');
    this.load.audio('sfx_barrel_destroy', '/assets/audio/sfx/enemies/death.mp3');
    this.load.audio('sfx_fireball_spawn', '/assets/audio/sfx/enemies/hit.mp3');
    this.load.audio('sfx_hammer_pickup', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_hammer_swing', '/assets/audio/sfx/player/attack.mp3');
    this.load.audio('sfx_hammer_expire', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_bonus_countdown', '/assets/audio/sfx/ui/menu_select.mp3');
    this.load.audio('sfx_extra_life', '/assets/audio/sfx/items/health_restore.mp3');
    this.load.audio('sfx_level_complete', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_victory', '/assets/audio/sfx/ui/victory.mp3');
  }

  /**
   * Generate procedural textures for game elements
   * This ensures the game can run even without all sprite assets
   */
  private generateProceduralAssets(): void {
    // Generate girder texture
    this.generateGirderTexture();

    // Generate ladder texture
    this.generateLadderTexture();

    // Generate barrel textures (always procedural)
    this.generateBarrelTexture();
    this.generateBlueBarrelTexture();

    // Generate hammer texture
    this.generateHammerTexture();

    // Generate oil drum texture
    this.generateOilDrumTexture();

    // Generate fireball texture
    this.generateFireballTexture();

    // Generate particle textures
    this.generateParticleTextures();

    // Generate Giant Ape textures (no image files exist)
    this.generateGiantApeTextures();

    // Generate captured friend texture
    this.generateCapturedFriendTexture();

    // Generate UI textures (hearts, mobile controls)
    this.generateUITextures();
  }

  private generateGirderTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 32;
    const height = 16;

    // Red girder background
    graphics.fillStyle(hexToNumber(THEME.girder), 1);
    graphics.fillRect(0, 0, width, height);

    // Girder rivets/details
    graphics.fillStyle(0x8b0000, 1);
    graphics.fillRect(0, 0, width, 2);
    graphics.fillRect(0, height - 2, width, 2);

    // Bolts
    graphics.fillStyle(0x404040, 1);
    graphics.fillCircle(4, height / 2, 2);
    graphics.fillCircle(width - 4, height / 2, 2);

    graphics.generateTexture('girder', width, height);
    graphics.destroy();
  }

  private generateLadderTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 16;
    const height = 32;
    const rungSpacing = 8;

    // Ladder sides (brown)
    graphics.fillStyle(hexToNumber(THEME.ladder), 1);
    graphics.fillRect(0, 0, 3, height);
    graphics.fillRect(width - 3, 0, 3, height);

    // Rungs
    graphics.fillStyle(0x78350f, 1);
    for (let y = 4; y < height; y += rungSpacing) {
      graphics.fillRect(3, y, width - 6, 3);
    }

    graphics.generateTexture('ladder', width, height);
    graphics.destroy();
  }

  private generateBarrelTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 24;

    // Barrel body (brown)
    graphics.fillStyle(hexToNumber(THEME.barrel), 1);
    graphics.fillCircle(size / 2, size / 2, size / 2 - 2);

    // Metal bands
    graphics.lineStyle(2, 0x404040, 1);
    graphics.strokeCircle(size / 2, size / 2, size / 2 - 2);
    graphics.strokeCircle(size / 2, size / 2, size / 3);

    graphics.generateTexture('barrel', size, size);
    graphics.destroy();
  }

  private generateBlueBarrelTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 24;

    // Barrel body (blue)
    graphics.fillStyle(0x3b82f6, 1);
    graphics.fillCircle(size / 2, size / 2, size / 2 - 2);

    // Metal bands
    graphics.lineStyle(2, 0x404040, 1);
    graphics.strokeCircle(size / 2, size / 2, size / 2 - 2);
    graphics.strokeCircle(size / 2, size / 2, size / 3);

    graphics.generateTexture('barrel_blue', size, size);
    graphics.destroy();
  }

  private generateHammerTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 24;
    const height = 32;

    // Handle (brown)
    graphics.fillStyle(0x8b4513, 1);
    graphics.fillRect(width / 2 - 2, height / 3, 4, height * 2 / 3);

    // Hammer head (gray)
    graphics.fillStyle(0x808080, 1);
    graphics.fillRect(2, 0, width - 4, height / 3);

    // Highlight
    graphics.fillStyle(0xa0a0a0, 1);
    graphics.fillRect(4, 2, width - 8, 4);

    graphics.generateTexture('hammer', width, height);
    graphics.destroy();
  }

  private generateOilDrumTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 32;
    const height = 40;

    // Drum body (dark blue/black)
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(4, 4, width - 8, height - 8);

    // Top and bottom rims
    graphics.fillStyle(0x404060, 1);
    graphics.fillRect(2, 2, width - 4, 6);
    graphics.fillRect(2, height - 8, width - 4, 6);

    // OIL text indicator
    graphics.fillStyle(0xff6600, 1);
    graphics.fillRect(8, height / 2 - 4, width - 16, 8);

    graphics.generateTexture('oil_drum', width, height);
    graphics.destroy();
  }

  private generateFireballTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 20;

    // Outer glow (orange)
    graphics.fillStyle(0xff6600, 0.6);
    graphics.fillCircle(size / 2, size / 2, size / 2);

    // Inner core (yellow)
    graphics.fillStyle(0xffcc00, 1);
    graphics.fillCircle(size / 2, size / 2, size / 3);

    // Hot center (white)
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(size / 2, size / 2, size / 6);

    graphics.generateTexture('fireball', size, size);
    graphics.destroy();
  }

  private generateParticleTextures(): void {
    // Small particle for effects
    const colors = [
      { name: 'particle_orange', color: 0xf7931a },
      { name: 'particle_white', color: 0xffffff },
      { name: 'particle_red', color: 0xff0000 },
      { name: 'particle_blue', color: 0x3b82f6 },
    ];

    for (const { name, color } of colors) {
      if (this.textures.exists(name)) continue;

      const graphics = this.make.graphics({ x: 0, y: 0 });
      graphics.fillStyle(color, 1);
      graphics.fillCircle(4, 4, 4);
      graphics.generateTexture(name, 8, 8);
      graphics.destroy();
    }
  }

  private generateGiantApeTextures(): void {
    // Generate IDLE pose
    this.generateKongIdleTexture();
    // Generate THROWING pose
    this.generateKongThrowTexture();
    // Climb texture (same as idle for now)
    this.generateKongIdleTexture('giant_ape_climb');
  }

  private generateKongIdleTexture(textureName = 'giant_ape_idle'): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 80;
    const height = 96;

    // Colors - classic brown gorilla
    const furDark = 0x4a2c17;      // Dark brown fur
    const furMain = 0x6b4423;      // Main brown fur
    const furLight = 0x8b5a2b;     // Light brown highlights
    const skin = 0xc4a76c;         // Tan skin (face, chest)
    const skinDark = 0x9a8055;     // Darker skin
    const eyeWhite = 0xffffff;
    const eyePupil = 0x000000;

    // === BODY (barrel chest) ===
    // Main torso - large barrel shape
    graphics.fillStyle(furMain, 1);
    graphics.fillEllipse(40, 52, 44, 38);

    // Chest/belly lighter patch (tan skin showing)
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(40, 54, 24, 22);

    // Darker shading on sides
    graphics.fillStyle(furDark, 1);
    graphics.fillEllipse(18, 50, 12, 28);
    graphics.fillEllipse(62, 50, 12, 28);

    // === HEAD ===
    // Main head shape
    graphics.fillStyle(furMain, 1);
    graphics.fillEllipse(40, 20, 26, 22);

    // Brow ridge (darker, pronounced)
    graphics.fillStyle(furDark, 1);
    graphics.fillEllipse(40, 14, 24, 8);

    // Face/muzzle area (skin colored)
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(40, 24, 16, 12);

    // Nose
    graphics.fillStyle(skinDark, 1);
    graphics.fillEllipse(40, 24, 8, 6);

    // Nostrils
    graphics.fillStyle(0x3d2817, 1);
    graphics.fillCircle(37, 25, 2);
    graphics.fillCircle(43, 25, 2);

    // Mouth line
    graphics.lineStyle(2, 0x3d2817, 1);
    graphics.beginPath();
    graphics.moveTo(34, 30);
    graphics.lineTo(40, 32);
    graphics.lineTo(46, 30);
    graphics.strokePath();

    // Eyes - white with pupils
    graphics.fillStyle(eyeWhite, 1);
    graphics.fillEllipse(33, 16, 6, 5);
    graphics.fillEllipse(47, 16, 6, 5);

    // Pupils (looking forward menacingly)
    graphics.fillStyle(eyePupil, 1);
    graphics.fillCircle(34, 16, 2);
    graphics.fillCircle(46, 16, 2);

    // Angry eyebrow lines
    graphics.lineStyle(2, furDark, 1);
    graphics.beginPath();
    graphics.moveTo(28, 12);
    graphics.lineTo(36, 14);
    graphics.strokePath();
    graphics.beginPath();
    graphics.moveTo(52, 12);
    graphics.lineTo(44, 14);
    graphics.strokePath();

    // === ARMS (long, powerful) ===
    // Left arm - hanging down
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(4, 36, 16, 42, 6);
    graphics.fillStyle(furLight, 1);
    graphics.fillRoundedRect(8, 38, 8, 38, 4);

    // Left hand (skin)
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(12, 80, 10, 8);

    // Right arm - hanging down
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(60, 36, 16, 42, 6);
    graphics.fillStyle(furLight, 1);
    graphics.fillRoundedRect(64, 38, 8, 38, 4);

    // Right hand
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(68, 80, 10, 8);

    // === LEGS (shorter, bent) ===
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(24, 74, 14, 20, 4);
    graphics.fillRoundedRect(42, 74, 14, 20, 4);

    // Feet
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(31, 92, 10, 6);
    graphics.fillEllipse(49, 92, 10, 6);

    // === EARS ===
    graphics.fillStyle(furDark, 1);
    graphics.fillCircle(18, 16, 5);
    graphics.fillCircle(62, 16, 5);
    graphics.fillStyle(skin, 0.6);
    graphics.fillCircle(18, 16, 3);
    graphics.fillCircle(62, 16, 3);

    graphics.generateTexture(textureName, width, height);
    graphics.destroy();
  }

  private generateKongThrowTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 80;
    const height = 96;

    // Colors
    const furDark = 0x4a2c17;
    const furMain = 0x6b4423;
    const furLight = 0x8b5a2b;
    const skin = 0xc4a76c;
    const skinDark = 0x9a8055;
    const eyeWhite = 0xffffff;
    const eyePupil = 0x000000;

    // === BODY (same as idle) ===
    graphics.fillStyle(furMain, 1);
    graphics.fillEllipse(40, 52, 44, 38);
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(40, 54, 24, 22);
    graphics.fillStyle(furDark, 1);
    graphics.fillEllipse(18, 50, 12, 28);
    graphics.fillEllipse(62, 50, 12, 28);

    // === HEAD (same as idle) ===
    graphics.fillStyle(furMain, 1);
    graphics.fillEllipse(40, 20, 26, 22);
    graphics.fillStyle(furDark, 1);
    graphics.fillEllipse(40, 14, 24, 8);
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(40, 24, 16, 12);
    graphics.fillStyle(skinDark, 1);
    graphics.fillEllipse(40, 24, 8, 6);
    graphics.fillStyle(0x3d2817, 1);
    graphics.fillCircle(37, 25, 2);
    graphics.fillCircle(43, 25, 2);
    graphics.lineStyle(2, 0x3d2817, 1);
    graphics.beginPath();
    graphics.moveTo(34, 30);
    graphics.lineTo(40, 32);
    graphics.lineTo(46, 30);
    graphics.strokePath();
    graphics.fillStyle(eyeWhite, 1);
    graphics.fillEllipse(33, 16, 6, 5);
    graphics.fillEllipse(47, 16, 6, 5);
    graphics.fillStyle(eyePupil, 1);
    graphics.fillCircle(34, 16, 2);
    graphics.fillCircle(46, 16, 2);
    graphics.lineStyle(2, furDark, 1);
    graphics.beginPath();
    graphics.moveTo(28, 12);
    graphics.lineTo(36, 14);
    graphics.strokePath();
    graphics.beginPath();
    graphics.moveTo(52, 12);
    graphics.lineTo(44, 14);
    graphics.strokePath();

    // === LEFT ARM - RAISED holding barrel ===
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(2, 16, 16, 36, 6);
    graphics.fillStyle(furLight, 1);
    graphics.fillRoundedRect(6, 18, 8, 32, 4);
    // Left hand raised
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(10, 14, 10, 8);

    // Small barrel in hand
    graphics.fillStyle(0x78350f, 1);
    graphics.fillCircle(10, 6, 8);
    graphics.lineStyle(2, 0x404040, 1);
    graphics.strokeCircle(10, 6, 8);

    // === RIGHT ARM - down ===
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(60, 36, 16, 42, 6);
    graphics.fillStyle(furLight, 1);
    graphics.fillRoundedRect(64, 38, 8, 38, 4);
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(68, 80, 10, 8);

    // === LEGS ===
    graphics.fillStyle(furMain, 1);
    graphics.fillRoundedRect(24, 74, 14, 20, 4);
    graphics.fillRoundedRect(42, 74, 14, 20, 4);
    graphics.fillStyle(skin, 1);
    graphics.fillEllipse(31, 92, 10, 6);
    graphics.fillEllipse(49, 92, 10, 6);

    // === EARS ===
    graphics.fillStyle(furDark, 1);
    graphics.fillCircle(18, 16, 5);
    graphics.fillCircle(62, 16, 5);
    graphics.fillStyle(skin, 0.6);
    graphics.fillCircle(18, 16, 3);
    graphics.fillCircle(62, 16, 3);

    graphics.generateTexture('giant_ape_throw', width, height);
    graphics.destroy();
  }

  private generateCapturedFriendTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const width = 24;
    const height = 32;

    // Simple figure with pink dress
    // Head
    graphics.fillStyle(0xffd7b5, 1); // Skin tone
    graphics.fillCircle(12, 8, 6);

    // Hair
    graphics.fillStyle(0xffd700, 1); // Blonde
    graphics.fillCircle(12, 6, 5);

    // Body/dress
    graphics.fillStyle(0xff69b4, 1); // Pink
    graphics.fillTriangle(6, 14, 18, 14, 12, 28);

    // Arms raised (calling for help)
    graphics.fillStyle(0xffd7b5, 1);
    graphics.fillRect(4, 10, 4, 8);
    graphics.fillRect(16, 10, 4, 8);

    graphics.generateTexture('captured_friend', width, height);
    graphics.destroy();
  }

  private generateUITextures(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    // Heart icon (for HUD)
    const heartSize = 24;
    graphics.fillStyle(0xef4444, 1);
    graphics.fillCircle(heartSize / 3, heartSize / 3, heartSize / 3);
    graphics.fillCircle(heartSize * 2 / 3, heartSize / 3, heartSize / 3);
    graphics.fillTriangle(0, heartSize / 3, heartSize, heartSize / 3, heartSize / 2, heartSize);
    graphics.generateTexture('ui_heart_full', heartSize, heartSize);
    graphics.clear();

    // Empty heart
    graphics.lineStyle(2, 0x57534e);
    graphics.strokeCircle(heartSize / 3, heartSize / 3, heartSize / 3 - 1);
    graphics.strokeCircle(heartSize * 2 / 3, heartSize / 3, heartSize / 3 - 1);
    graphics.generateTexture('ui_heart_empty', heartSize, heartSize);
    graphics.clear();

    // Mobile D-pad buttons
    const btnSize = 48;
    // Left button
    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2 - 8, btnSize / 2, btnSize / 2 + 4, btnSize / 2 - 8, btnSize / 2 + 4, btnSize / 2 + 8);
    graphics.generateTexture('mobile_left', btnSize, btnSize);
    graphics.clear();

    // Right button
    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2 + 8, btnSize / 2, btnSize / 2 - 4, btnSize / 2 - 8, btnSize / 2 - 4, btnSize / 2 + 8);
    graphics.generateTexture('mobile_right', btnSize, btnSize);
    graphics.clear();

    // Up button
    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2, btnSize / 2 - 8, btnSize / 2 - 8, btnSize / 2 + 4, btnSize / 2 + 8, btnSize / 2 + 4);
    graphics.generateTexture('mobile_up', btnSize, btnSize);
    graphics.clear();

    // Down button
    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2, btnSize / 2 + 8, btnSize / 2 - 8, btnSize / 2 - 4, btnSize / 2 + 8, btnSize / 2 - 4);
    graphics.generateTexture('mobile_down', btnSize, btnSize);
    graphics.clear();

    // Jump button
    const jumpSize = 64;
    graphics.fillStyle(hexToNumber(THEME.primary), 0.6);
    graphics.fillCircle(jumpSize / 2, jumpSize / 2, jumpSize / 2);
    graphics.fillStyle(0xfafaf9, 0.5);
    graphics.fillTriangle(jumpSize / 2, jumpSize / 2 - 12, jumpSize / 2 - 12, jumpSize / 2 + 8, jumpSize / 2 + 12, jumpSize / 2 + 8);
    graphics.generateTexture('mobile_jump', jumpSize, jumpSize);

    graphics.destroy();
  }

  private createAnimations(): void {
    // Player idle animation - only create if textures loaded
    if (!this.anims.exists('player_idle') &&
        this.textures.exists('hodl_idle') &&
        this.textures.exists('hodl_idle2')) {
      this.anims.create({
        key: 'player_idle',
        frames: [
          { key: 'hodl_idle' },
          { key: 'hodl_idle2' },
        ],
        frameRate: 2,
        repeat: -1,
      });
    }

    // Player walk animation
    if (!this.anims.exists('player_walk') &&
        this.textures.exists('hodl_walk1') &&
        this.textures.exists('hodl_walk2') &&
        this.textures.exists('hodl_walk3') &&
        this.textures.exists('hodl_walk4')) {
      this.anims.create({
        key: 'player_walk',
        frames: [
          { key: 'hodl_walk1' },
          { key: 'hodl_walk2' },
          { key: 'hodl_walk3' },
          { key: 'hodl_walk4' },
        ],
        frameRate: 10,
        repeat: -1,
      });
    }

    // Player jump animation
    if (!this.anims.exists('player_jump') &&
        this.textures.exists('hodl_jump1') &&
        this.textures.exists('hodl_jump2')) {
      this.anims.create({
        key: 'player_jump',
        frames: [
          { key: 'hodl_jump1' },
          { key: 'hodl_jump2' },
        ],
        frameRate: 8,
        repeat: 0,
      });
    }

    // Player climb animation (use climb sprites or fallback to walk)
    if (!this.anims.exists('player_climb')) {
      const hasClimbSprites = this.textures.exists('hodl_climb1') && this.textures.exists('hodl_climb2');
      const hasWalkSprites = this.textures.exists('hodl_walk1') && this.textures.exists('hodl_walk3');

      if (hasClimbSprites || hasWalkSprites) {
        const climbFrames = hasClimbSprites
          ? [{ key: 'hodl_climb1' }, { key: 'hodl_climb2' }]
          : [{ key: 'hodl_walk1' }, { key: 'hodl_walk3' }];

        this.anims.create({
          key: 'player_climb',
          frames: climbFrames,
          frameRate: 6,
          repeat: -1,
        });
      }
    }

    // Player hammer swing animation (use hammer sprites or fallback to walk)
    if (!this.anims.exists('player_hammer')) {
      const hasHammerSprites = this.textures.exists('hodl_hammer1') && this.textures.exists('hodl_hammer2');
      const hasWalkSprites = this.textures.exists('hodl_walk2') && this.textures.exists('hodl_walk4');

      if (hasHammerSprites || hasWalkSprites) {
        const hammerFrames = hasHammerSprites
          ? [{ key: 'hodl_hammer1' }, { key: 'hodl_hammer2' }]
          : [{ key: 'hodl_walk2' }, { key: 'hodl_walk4' }];

        this.anims.create({
          key: 'player_hammer',
          frames: hammerFrames,
          frameRate: 5,
          repeat: -1,
        });
      }
    }

    // Player death animation
    if (!this.anims.exists('player_death') && this.textures.exists('hodl_knockdown')) {
      this.anims.create({
        key: 'player_death',
        frames: [{ key: 'hodl_knockdown' }],
        frameRate: 1,
        repeat: 0,
      });
    }
  }
}
