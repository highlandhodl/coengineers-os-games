/**
 * BootScene
 * Handles asset preloading for Hodl's Ultimate Challenge.
 * Loads all sprites, backgrounds, audio, and generates procedural textures.
 */

import Phaser from 'phaser';
import { CANVAS_WIDTH, CANVAS_HEIGHT, THEME, hexToNumber } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.createLoadingUI();
    this.loadPlayerSprites();
    this.loadEnemySprites();
    this.loadBackgrounds();
    this.loadCollectibles();
    this.loadUIAssets();
    this.loadAudio();
  }

  create(): void {
    // Generate procedural textures for all game elements
    this.createPlatformTextures();
    this.createPowerUpTextures();
    this.createProjectileTextures();
    this.createParticleTextures();
    this.createCheckpointTexture();
    this.createHazardTextures();
    this.createBossTextures();
    this.createUITextures();
    this.createTokenTexture();

    // Start the main scene
    this.scene.start('MainScene');
  }

  private createLoadingUI(): void {
    const width = CANVAS_WIDTH;
    const height = CANVAS_HEIGHT;
    const primaryColor = hexToNumber(THEME.primary);

    // Loading text
    const loadingText = this.add.text(width / 2, height / 2 - 60, 'LOADING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.primary,
    });
    loadingText.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(width / 2, height / 2 - 35, "Hodl's Ultimate Challenge", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });
    subtitle.setOrigin(0.5);

    // Progress bar background
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 20, 0x292524);
    progressBarBg.setStrokeStyle(2, primaryColor);

    // Progress bar fill
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, primaryColor);
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Percentage text
    const percentText = this.add.text(width / 2, height / 2 + 30, '0%', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: THEME.text,
    });
    percentText.setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      percentText.setText(`${Math.floor(value * 100)}%`);
    });
  }

  private loadPlayerSprites(): void {
    const basePath = '/assets/characters/heroes/honeybadger/';

    // Idle animations
    this.load.image('hodl_idle', `${basePath}honeybadger_01_idle.png`);
    this.load.image('hodl_idle2', `${basePath}honeybadger_02_idle2.png`);
    this.load.image('hodl_idle3', `${basePath}honeybadger_03_idle3.png`);
    this.load.image('hodl_idle4', `${basePath}honeybadger_04_idle4.png`);

    // Walk animations
    this.load.image('hodl_walk1', `${basePath}honeybadger_05_walk1.png`);
    this.load.image('hodl_walk2', `${basePath}honeybadger_06_walk2.png`);
    this.load.image('hodl_walk3', `${basePath}honeybadger_07_walk3.png`);
    this.load.image('hodl_walk4', `${basePath}honeybadger_08_walk4.png`);

    // Attack animations
    this.load.image('hodl_attack1', `${basePath}honeybadger_09_attack1.png`);
    this.load.image('hodl_attack2', `${basePath}honeybadger_10_attack2.png`);

    // Jump animations
    this.load.image('hodl_jump1', `${basePath}honeybadger_13_jump1.png`);
    this.load.image('hodl_jump2', `${basePath}honeybadger_14_jump2.png`);
    this.load.image('hodl_jump3', `${basePath}honeybadger_15_jump3.png`);
    this.load.image('hodl_jump4', `${basePath}honeybadger_16_jump4.png`);

    // Land and fall
    this.load.image('hodl_land', `${basePath}honeybadger_17_land.png`);
    this.load.image('hodl_fall', `${basePath}honeybadger_18_fall.png`);

    // Hurt and death
    this.load.image('hodl_knockdown', `${basePath}honeybadger_19_knockdown.png`);
    this.load.image('hodl_death', `${basePath}honeybadger_20_death.png`);
  }

  private loadEnemySprites(): void {
    // Terminal enemies (Level 1) - use correct file names
    const terminalPath = '/assets/characters/enemies/terminal/';
    this.load.image('terminal_idle', `${terminalPath}terminal_05_neutral.png`);
    this.load.image('terminal_walk1', `${terminalPath}terminal_06_walk1.png`);
    this.load.image('terminal_walk2', `${terminalPath}terminal_07_walk2.png`);
    this.load.image('terminal_attack', `${terminalPath}terminal_09_attack_electric.png`);
    this.load.image('terminal_death', `${terminalPath}terminal_19_death.png`);

    // Time enemies (Level 2) - use correct file names
    const timePath = '/assets/characters/enemies/time/';
    this.load.image('time_idle', `${timePath}time_01_idle.png`);
    this.load.image('time_fly1', `${timePath}time_05_walk1.png`);
    this.load.image('time_fly2', `${timePath}time_06_walk2.png`);
    this.load.image('time_attack', `${timePath}time_13_attack_charge.png`);
    this.load.image('time_death', `${timePath}time_20_death.png`);

    // FUD enemies (Level 3) - use correct file names
    const fudPath = '/assets/characters/enemies/fud/';
    this.load.image('fud_idle', `${fudPath}fud_01_idle.png`);
    this.load.image('fud_move1', `${fudPath}fud_02_walk_left.png`);
    this.load.image('fud_move2', `${fudPath}fud_03_walk_right.png`);
    this.load.image('fud_attack', `${fudPath}fud_08_attack_burst.png`);
    this.load.image('fud_death', `${fudPath}fud_14_death3.png`);

    // Boss FUD - larger FUD sprites
    this.load.image('boss_idle', `${fudPath}fud_05_idle2.png`);
    this.load.image('boss_charge', `${fudPath}fud_06_charge.png`);
    this.load.image('boss_attack', `${fudPath}fud_08_attack_burst.png`);
    this.load.image('boss_angry', `${fudPath}fud_09_angry.png`);
    this.load.image('boss_rage', `${fudPath}fud_10_rage.png`);
    this.load.image('boss_death', `${fudPath}fud_11_explode.png`);
  }

  private loadBackgrounds(): void {
    // Level 1: Terminal/Server Room
    const serverPath = '/assets/backgrounds/server_room/';
    this.load.image('bg_terminal_far', `${serverPath}row1_01.png`);
    this.load.image('bg_terminal_mid', `${serverPath}row2_01.png`);
    this.load.image('bg_terminal_near', `${serverPath}row3_01.png`);

    // Level 2: Tech City / Clock Tower
    const techPath = '/assets/backgrounds/tech_city/';
    this.load.image('bg_clock_far', `${techPath}row1_01.png`);
    this.load.image('bg_clock_mid', `${techPath}row2_01.png`);
    this.load.image('bg_clock_near', `${techPath}row3_01.png`);

    // Level 3 & Boss: Boss Arena
    const bossPath = '/assets/backgrounds/boss_arena/';
    this.load.image('bg_fud_far', `${bossPath}row1_01.png`);
    this.load.image('bg_fud_mid', `${bossPath}row2_01.png`);
    this.load.image('bg_fud_near', `${bossPath}row3_01.png`);
  }

  private loadCollectibles(): void {
    // AI Token collectibles (prompts)
    const promptPath = '/assets/items/prompts/';
    this.load.image('token_idle', `${promptPath}prompt_01_idle.png`);
    this.load.image('token_sparkle', `${promptPath}prompt_05_sparkle1.png`);
    this.load.image('token_glow', `${promptPath}prompt_09_glow1.png`);

    // Health hearts - use correct file names
    this.load.image('heart_pickup', '/assets/items/health_heart/medium-heart.png');
  }

  private loadUIAssets(): void {
    this.load.image('btn_pause', '/assets/ui/menu_buttons/pause-orange.png');
    this.load.image('btn_play', '/assets/ui/menu_buttons/play-orange.png');
  }

  private loadAudio(): void {
    // Music
    this.load.audio('music_level1', '/assets/audio/music/level_01.mp3');
    this.load.audio('music_level2', '/assets/audio/music/level_02.mp3');
    this.load.audio('music_boss', '/assets/audio/music/boss_theme.mp3');
    this.load.audio('music_victory', '/assets/audio/music/victory.mp3');
    this.load.audio('music_gameover', '/assets/audio/music/game_over.mp3');

    // Sound effects - use correct file names
    this.load.audio('sfx_jump', '/assets/audio/sfx/player/jump.mp3');
    this.load.audio('sfx_land', '/assets/audio/sfx/player/land.mp3');
    this.load.audio('sfx_hurt', '/assets/audio/sfx/player/hurt.mp3');
    this.load.audio('sfx_death', '/assets/audio/sfx/player/death.mp3');
    this.load.audio('sfx_enemy_defeat', '/assets/audio/sfx/enemies/death.mp3');
    this.load.audio('sfx_token_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_heart_collect', '/assets/audio/sfx/items/health_restore.mp3');
    this.load.audio('sfx_powerup_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_checkpoint', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_level_complete', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_boss_intro', '/assets/audio/sfx/ui/menu_confirm.mp3');
    this.load.audio('sfx_boss_hit', '/assets/audio/sfx/enemies/hit.mp3');
    this.load.audio('sfx_boss_defeat', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_victory', '/assets/audio/sfx/ui/victory.mp3');
  }

  private createTokenTexture(): void {
    // Simple 16x16 coin-style token
    const size = 16;
    const graphics = this.make.graphics({});
    const cx = size / 2;
    const cy = size / 2;

    // Orange coin circle
    graphics.fillStyle(hexToNumber(THEME.primary));
    graphics.fillCircle(cx, cy, 7);

    // Inner highlight
    graphics.fillStyle(0xfb923c);
    graphics.fillCircle(cx - 1, cy - 1, 4);

    // White shine dot
    graphics.fillStyle(0xffffff);
    graphics.fillCircle(cx - 2, cy - 2, 2);

    graphics.generateTexture('token', size, size);
    graphics.destroy();
  }

  private createPlatformTextures(): void {
    const tileSize = 32;
    const graphics = this.make.graphics({});

    // Terminal theme platform (cyan/green)
    graphics.fillStyle(0x0d9488);
    graphics.fillRect(0, 0, tileSize, tileSize);
    graphics.fillStyle(0x14b8a6);
    graphics.fillRect(2, 2, tileSize - 4, tileSize - 8);
    graphics.fillStyle(0x5eead4, 0.3);
    graphics.fillRect(4, 4, tileSize - 8, 4);
    graphics.generateTexture('platform_terminal', tileSize, tileSize);
    graphics.clear();

    // Clockwork theme platform (bronze/gold)
    graphics.fillStyle(0x92400e);
    graphics.fillRect(0, 0, tileSize, tileSize);
    graphics.fillStyle(0xd97706);
    graphics.fillRect(2, 2, tileSize - 4, tileSize - 8);
    graphics.fillStyle(0xfbbf24, 0.3);
    graphics.fillRect(4, 4, tileSize - 8, 4);
    graphics.generateTexture('platform_clock', tileSize, tileSize);
    graphics.clear();

    // FUD theme platform (purple/red)
    graphics.fillStyle(0x6b21a8);
    graphics.fillRect(0, 0, tileSize, tileSize);
    graphics.fillStyle(0xa855f7);
    graphics.fillRect(2, 2, tileSize - 4, tileSize - 8);
    graphics.fillStyle(0xd8b4fe, 0.3);
    graphics.fillRect(4, 4, tileSize - 8, 4);
    graphics.generateTexture('platform_fud', tileSize, tileSize);
    graphics.clear();

    // Ground platform (wider)
    const groundWidth = 64;
    graphics.fillStyle(0x44403c);
    graphics.fillRect(0, 0, groundWidth, tileSize);
    graphics.fillStyle(0x57534e);
    graphics.fillRect(2, 2, groundWidth - 4, tileSize - 8);
    graphics.generateTexture('platform_ground', groundWidth, tileSize);

    graphics.destroy();
  }

  private createPowerUpTextures(): void {
    // Polished 28x28 powerup sprites with high contrast (like game 2 clocks)
    const size = 28;
    const graphics = this.make.graphics({});
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = 12;
    const innerRadius = 8;

    // === SPEED BOOST (Orange body + Gold face + Lightning) ===
    // Outer body with stroke
    graphics.fillStyle(0xc2410c); // Dark orange
    graphics.fillCircle(cx, cy, outerRadius);
    graphics.lineStyle(2, 0x7c2d12); // Darker stroke
    graphics.strokeCircle(cx, cy, outerRadius);
    // Inner face (high contrast - gold/yellow)
    graphics.fillStyle(0xfbbf24); // Gold
    graphics.fillCircle(cx, cy, innerRadius);
    // Shine highlight
    graphics.fillStyle(0xfef3c7, 0.6);
    graphics.fillCircle(cx - 2, cy - 2, 4);
    // Lightning bolt icon (dark for contrast on gold)
    graphics.fillStyle(0x92400e);
    graphics.beginPath();
    graphics.moveTo(cx + 1, cy - 6);
    graphics.lineTo(cx - 2, cy);
    graphics.lineTo(cx + 1, cy);
    graphics.lineTo(cx - 1, cy + 6);
    graphics.lineTo(cx + 2, cy);
    graphics.lineTo(cx - 1, cy);
    graphics.closePath();
    graphics.fillPath();
    graphics.generateTexture('powerup_speed', size, size);
    graphics.clear();

    // === SLOW TIME (Blue body + Light blue face + Clock) ===
    graphics.fillStyle(0x1d4ed8); // Dark blue
    graphics.fillCircle(cx, cy, outerRadius);
    graphics.lineStyle(2, 0x1e3a8a); // Darker stroke
    graphics.strokeCircle(cx, cy, outerRadius);
    // Inner face (high contrast - light blue/white)
    graphics.fillStyle(0xdbeafe); // Very light blue
    graphics.fillCircle(cx, cy, innerRadius);
    // Shine
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillCircle(cx - 2, cy - 2, 3);
    // Clock icon (hour + minute hands)
    graphics.lineStyle(2, 0x1e40af);
    graphics.lineBetween(cx, cy, cx, cy - 5); // 12 o'clock hand
    graphics.lineBetween(cx, cy, cx + 4, cy); // 3 o'clock hand
    // Center dot
    graphics.fillStyle(0x1e40af);
    graphics.fillCircle(cx, cy, 2);
    graphics.generateTexture('powerup_slowtime', size, size);
    graphics.clear();

    // === SHIELD (Green body + Light green face + Shield shape) ===
    graphics.fillStyle(0x15803d); // Dark green
    graphics.fillCircle(cx, cy, outerRadius);
    graphics.lineStyle(2, 0x14532d); // Darker stroke
    graphics.strokeCircle(cx, cy, outerRadius);
    // Inner face (high contrast - light mint)
    graphics.fillStyle(0xbbf7d0); // Light mint
    graphics.fillCircle(cx, cy, innerRadius);
    // Shine
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillCircle(cx - 2, cy - 2, 3);
    // Shield icon
    graphics.fillStyle(0x166534);
    graphics.beginPath();
    graphics.moveTo(cx, cy - 5);
    graphics.lineTo(cx + 5, cy - 2);
    graphics.lineTo(cx + 4, cy + 3);
    graphics.lineTo(cx, cy + 6);
    graphics.lineTo(cx - 4, cy + 3);
    graphics.lineTo(cx - 5, cy - 2);
    graphics.closePath();
    graphics.fillPath();
    // Shield inner highlight
    graphics.fillStyle(0x22c55e, 0.5);
    graphics.beginPath();
    graphics.moveTo(cx, cy - 3);
    graphics.lineTo(cx + 3, cy - 1);
    graphics.lineTo(cx + 2, cy + 2);
    graphics.lineTo(cx, cy + 4);
    graphics.lineTo(cx - 2, cy + 2);
    graphics.lineTo(cx - 3, cy - 1);
    graphics.closePath();
    graphics.fillPath();
    graphics.generateTexture('powerup_shield', size, size);
    graphics.clear();

    // === RAPID FIRE (Red body + Pink face + Bullets/Star) ===
    graphics.fillStyle(0xb91c1c); // Dark red
    graphics.fillCircle(cx, cy, outerRadius);
    graphics.lineStyle(2, 0x7f1d1d); // Darker stroke
    graphics.strokeCircle(cx, cy, outerRadius);
    // Inner face (high contrast - light pink)
    graphics.fillStyle(0xfecaca); // Light pink
    graphics.fillCircle(cx, cy, innerRadius);
    // Shine
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillCircle(cx - 2, cy - 2, 3);
    // Star burst icon (4 points)
    graphics.fillStyle(0x991b1b);
    // Vertical bar
    graphics.fillRect(cx - 1.5, cy - 6, 3, 12);
    // Horizontal bar
    graphics.fillRect(cx - 6, cy - 1.5, 12, 3);
    // Center circle
    graphics.fillStyle(0xdc2626);
    graphics.fillCircle(cx, cy, 3);
    graphics.generateTexture('powerup_rapidfire', size, size);

    graphics.destroy();
  }

  private createProjectileTextures(): void {
    const graphics = this.make.graphics({});

    // Player projectile (orange energy ball)
    const playerSize = 12;
    graphics.fillStyle(0xf97316);
    graphics.fillCircle(playerSize / 2, playerSize / 2, playerSize / 2);
    graphics.fillStyle(0xfed7aa, 0.7);
    graphics.fillCircle(playerSize / 2 - 1, playerSize / 2 - 1, playerSize / 3);
    graphics.generateTexture('projectile_player', playerSize, playerSize);
    graphics.clear();

    // Enemy projectile (purple)
    const enemySize = 10;
    graphics.fillStyle(0xa855f7);
    graphics.fillCircle(enemySize / 2, enemySize / 2, enemySize / 2);
    graphics.fillStyle(0xe9d5ff, 0.7);
    graphics.fillCircle(enemySize / 2 - 1, enemySize / 2 - 1, enemySize / 3);
    graphics.generateTexture('projectile_enemy', enemySize, enemySize);
    graphics.clear();

    // Boss projectile (larger, red)
    const bossSize = 20;
    graphics.fillStyle(0xef4444, 0.4);
    graphics.fillCircle(bossSize / 2, bossSize / 2, bossSize / 2);
    graphics.fillStyle(0xef4444);
    graphics.fillCircle(bossSize / 2, bossSize / 2, bossSize / 2 - 4);
    graphics.fillStyle(0xfecaca, 0.7);
    graphics.fillCircle(bossSize / 2 - 2, bossSize / 2 - 2, bossSize / 4);
    graphics.generateTexture('projectile_boss', bossSize, bossSize);

    graphics.destroy();
  }

  private createParticleTextures(): void {
    const size = 12;
    const graphics = this.make.graphics({});

    // Orange particle
    graphics.fillStyle(hexToNumber(THEME.primary), 0.9);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.fillStyle(0xfed7aa, 0.6);
    graphics.fillCircle(size / 2, size / 2, size / 3);
    graphics.generateTexture('particle_orange', size, size);
    graphics.clear();

    // Green particle
    graphics.fillStyle(hexToNumber(THEME.success), 0.9);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.fillStyle(0xbbf7d0, 0.6);
    graphics.fillCircle(size / 2, size / 2, size / 3);
    graphics.generateTexture('particle_green', size, size);
    graphics.clear();

    // Purple particle
    graphics.fillStyle(hexToNumber(THEME.secondary), 0.9);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.fillStyle(0xe9d5ff, 0.6);
    graphics.fillCircle(size / 2, size / 2, size / 3);
    graphics.generateTexture('particle_purple', size, size);
    graphics.clear();

    // White particle
    graphics.fillStyle(0xffffff, 0.9);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.generateTexture('particle_white', size, size);
    graphics.clear();

    // Red particle
    graphics.fillStyle(hexToNumber(THEME.danger), 0.9);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.fillStyle(0xfecaca, 0.6);
    graphics.fillCircle(size / 2, size / 2, size / 3);
    graphics.generateTexture('particle_red', size, size);

    graphics.destroy();
  }

  private createCheckpointTexture(): void {
    const width = 24;
    const height = 48;
    const graphics = this.make.graphics({});

    // Inactive checkpoint
    graphics.fillStyle(0x57534e);
    graphics.fillRect(0, 0, 6, height);
    graphics.fillStyle(0xa8a29e);
    graphics.fillTriangle(6, 4, 6, 20, 24, 12);
    graphics.generateTexture('checkpoint_inactive', width, height);
    graphics.clear();

    // Active checkpoint
    graphics.fillStyle(hexToNumber(THEME.primary));
    graphics.fillRect(0, 0, 6, height);
    graphics.fillStyle(hexToNumber(THEME.primary));
    graphics.fillTriangle(6, 4, 6, 20, 24, 12);
    graphics.fillStyle(0xfed7aa, 0.5);
    graphics.fillTriangle(8, 8, 8, 16, 18, 12);
    graphics.generateTexture('checkpoint_active', width, height);

    graphics.destroy();
  }

  private createHazardTextures(): void {
    const graphics = this.make.graphics({});

    // Cursor barrier
    graphics.fillStyle(0x22d3ee);
    graphics.fillRect(0, 0, 8, 48);
    graphics.generateTexture('hazard_cursor', 8, 48);
    graphics.clear();

    // Pendulum ball
    const pendSize = 32;
    graphics.fillStyle(0xd97706);
    graphics.fillCircle(pendSize / 2, pendSize / 2, pendSize / 2);
    graphics.fillStyle(0x92400e);
    graphics.fillCircle(pendSize / 2 + 2, pendSize / 2 + 2, pendSize / 2 - 4);
    graphics.fillStyle(0xfbbf24, 0.4);
    graphics.fillCircle(pendSize / 2 - 4, pendSize / 2 - 4, pendSize / 4);
    graphics.generateTexture('hazard_pendulum', pendSize, pendSize);
    graphics.clear();

    // Conveyor belt segment
    graphics.fillStyle(0x44403c);
    graphics.fillRect(0, 0, 32, 16);
    graphics.fillStyle(0x78716c);
    graphics.fillRect(4, 4, 8, 8);
    graphics.fillRect(20, 4, 8, 8);
    graphics.generateTexture('hazard_conveyor', 32, 16);
    graphics.clear();

    // Gear
    const gearSize = 40;
    const cx = gearSize / 2;
    const cy = gearSize / 2;
    graphics.fillStyle(0x78716c);
    graphics.fillCircle(cx, cy, gearSize / 2 - 2);
    graphics.fillStyle(0xa8a29e);
    graphics.fillCircle(cx, cy, gearSize / 3);
    graphics.fillStyle(0x44403c);
    graphics.fillCircle(cx, cy, 6);
    graphics.fillStyle(0x78716c);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const tx = cx + Math.cos(angle) * (gearSize / 2 + 2);
      const ty = cy + Math.sin(angle) * (gearSize / 2 + 2);
      graphics.fillRect(tx - 3, ty - 3, 6, 6);
    }
    graphics.generateTexture('hazard_gear', gearSize + 8, gearSize + 8);
    graphics.clear();

    // Fear zone overlay
    graphics.fillStyle(0xa855f7, 0.3);
    graphics.fillRect(0, 0, 64, 64);
    graphics.generateTexture('hazard_fear_zone', 64, 64);
    graphics.clear();

    // Doubt fog
    graphics.fillStyle(0x1c1917, 0.7);
    graphics.fillRect(0, 0, 64, 64);
    graphics.generateTexture('hazard_doubt_fog', 64, 64);

    graphics.destroy();
  }

  private createBossTextures(): void {
    const graphics = this.make.graphics({});

    // Boss shockwave
    const shockWidth = 80;
    const shockHeight = 24;
    graphics.fillStyle(0xef4444, 0.6);
    graphics.fillEllipse(shockWidth / 2, shockHeight / 2, shockWidth, shockHeight);
    graphics.fillStyle(0xfecaca, 0.4);
    graphics.fillEllipse(shockWidth / 2, shockHeight / 2, shockWidth - 20, shockHeight - 8);
    graphics.generateTexture('boss_shockwave', shockWidth, shockHeight);
    graphics.clear();

    // Boss health bar background
    graphics.fillStyle(0x292524);
    graphics.fillRoundedRect(0, 0, 200, 20, 4);
    graphics.strokeRoundedRect(0, 0, 200, 20, 4);
    graphics.generateTexture('boss_healthbar_bg', 200, 20);
    graphics.clear();

    // Boss health bar fill
    graphics.fillStyle(0xef4444);
    graphics.fillRoundedRect(0, 0, 196, 16, 3);
    graphics.generateTexture('boss_healthbar_fill', 196, 16);

    graphics.destroy();
  }

  private createUITextures(): void {
    const graphics = this.make.graphics({});

    // Heart icon (for HUD)
    const heartSize = 24;
    graphics.fillStyle(0xef4444);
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
    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2 - 8, btnSize / 2, btnSize / 2 + 4, btnSize / 2 - 8, btnSize / 2 + 4, btnSize / 2 + 8);
    graphics.generateTexture('mobile_left', btnSize, btnSize);
    graphics.clear();

    graphics.fillStyle(0x44403c, 0.6);
    graphics.fillCircle(btnSize / 2, btnSize / 2, btnSize / 2);
    graphics.fillStyle(0xfafaf9, 0.4);
    graphics.fillTriangle(btnSize / 2 + 8, btnSize / 2, btnSize / 2 - 4, btnSize / 2 - 8, btnSize / 2 - 4, btnSize / 2 + 8);
    graphics.generateTexture('mobile_right', btnSize, btnSize);
    graphics.clear();

    // Jump button
    const jumpSize = 64;
    graphics.fillStyle(hexToNumber(THEME.primary), 0.6);
    graphics.fillCircle(jumpSize / 2, jumpSize / 2, jumpSize / 2);
    graphics.fillStyle(0xfafaf9, 0.5);
    graphics.fillTriangle(jumpSize / 2, jumpSize / 2 - 12, jumpSize / 2 - 12, jumpSize / 2 + 8, jumpSize / 2 + 12, jumpSize / 2 + 8);
    graphics.generateTexture('mobile_jump', jumpSize, jumpSize);
    graphics.clear();

    // Shoot button
    graphics.fillStyle(0xef4444, 0.6);
    graphics.fillCircle(jumpSize / 2, jumpSize / 2, jumpSize / 2);
    graphics.fillStyle(0xfafaf9, 0.5);
    graphics.fillCircle(jumpSize / 2, jumpSize / 2, 8);
    graphics.generateTexture('mobile_shoot', jumpSize, jumpSize);

    graphics.destroy();
  }
}
