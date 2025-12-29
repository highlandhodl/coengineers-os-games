/**
 * UIScene
 * HUD overlay for Hodl's Ultimate Challenge.
 * Displays hearts, score, level name, power-up timer, and boss health.
 */

import Phaser from 'phaser';
import { CANVAS_WIDTH, THEME, hexToNumber, PLAYER_CONFIG } from '../config';

export class UIScene extends Phaser.Scene {
  // HUD elements
  private hearts: Phaser.GameObjects.Sprite[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private powerUpContainer!: Phaser.GameObjects.Container;
  private powerUpIcon!: Phaser.GameObjects.Sprite;
  private powerUpTimer!: Phaser.GameObjects.Text;
  private bossHealthContainer!: Phaser.GameObjects.Container;
  private bossHealthBar!: Phaser.GameObjects.Rectangle;
  private bossNameText!: Phaser.GameObjects.Text;
  private pauseButton!: Phaser.GameObjects.Container;
  private pauseButtonText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    this.createHeartsDisplay();
    this.createScoreDisplay();
    this.createLevelDisplay();
    this.createTimeDisplay();
    this.createPowerUpDisplay();
    this.createBossHealthDisplay();
    this.createPauseButton();

    // Listen to events from MainScene
    this.setupEventListeners();
  }

  private createHeartsDisplay(): void {
    const startX = 20;
    const startY = 20;
    const spacing = 28;

    for (let i = 0; i < PLAYER_CONFIG.maxHealth; i++) {
      const heart = this.add.sprite(startX + i * spacing, startY, 'ui_heart_full');
      heart.setOrigin(0, 0);
      heart.setScale(1);
      this.hearts.push(heart);
    }
  }

  private createScoreDisplay(): void {
    this.scoreText = this.add.text(CANVAS_WIDTH / 2, 16, 'SCORE: 0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: THEME.text,
    });
    this.scoreText.setOrigin(0.5, 0);
  }

  private createLevelDisplay(): void {
    this.levelText = this.add.text(CANVAS_WIDTH / 2, 36, 'Terminal Zone', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    });
    this.levelText.setOrigin(0.5, 0);
  }

  private createTimeDisplay(): void {
    this.timeText = this.add.text(CANVAS_WIDTH - 20, 16, '0:00', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: THEME.text,
    });
    this.timeText.setOrigin(1, 0);
  }

  private createPowerUpDisplay(): void {
    this.powerUpContainer = this.add.container(20, 55);
    this.powerUpContainer.setVisible(false);

    // Icon placeholder (20x20 procedural texture)
    this.powerUpIcon = this.add.sprite(0, 0, 'powerup_speed');
    this.powerUpContainer.add(this.powerUpIcon);

    // Timer text
    this.powerUpTimer = this.add.text(16, -6, '10s', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.primary,
    });
    this.powerUpContainer.add(this.powerUpTimer);
  }

  private createBossHealthDisplay(): void {
    this.bossHealthContainer = this.add.container(CANVAS_WIDTH / 2, 60);
    this.bossHealthContainer.setVisible(false);

    // Boss name
    this.bossNameText = this.add.text(0, -16, 'GIANT FUD', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.danger,
    });
    this.bossNameText.setOrigin(0.5);
    this.bossHealthContainer.add(this.bossNameText);

    // Health bar background
    const healthBg = this.add.rectangle(0, 0, 200, 16, hexToNumber(THEME.background));
    healthBg.setStrokeStyle(2, hexToNumber(THEME.danger));
    this.bossHealthContainer.add(healthBg);

    // Health bar fill
    this.bossHealthBar = this.add.rectangle(-96, 0, 192, 12, hexToNumber(THEME.danger));
    this.bossHealthBar.setOrigin(0, 0.5);
    this.bossHealthContainer.add(this.bossHealthBar);
  }

  private createPauseButton(): void {
    // Create pause button container (matches FUD Invaders style)
    this.pauseButton = this.add.container(CANVAS_WIDTH - 55, 50);

    // Button background
    const bg = this.add.rectangle(0, 0, 70, 28, 0x000000, 0.6);
    bg.setStrokeStyle(1, hexToNumber(THEME.primary));

    // Button text
    this.pauseButtonText = this.add.text(0, 0, 'PAUSE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    });
    this.pauseButtonText.setOrigin(0.5);

    // Keyboard hint
    const hint = this.add.text(0, 18, '[P]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6px',
      color: THEME.textMuted,
    });
    hint.setOrigin(0.5);

    this.pauseButton.add([bg, this.pauseButtonText, hint]);

    // Make interactive
    bg.setInteractive({ useHandCursor: true });

    // Hover effects
    bg.on('pointerover', () => {
      bg.setFillStyle(0x333333, 0.8);
      this.pauseButtonText.setColor(THEME.primary);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x000000, 0.6);
      this.pauseButtonText.setColor(THEME.textMuted);
    });

    // Click to pause
    bg.on('pointerdown', () => {
      const mainScene = this.scene.get('MainScene') as { pauseGame?: () => void };
      mainScene.pauseGame?.();
    });
  }

  private setupEventListeners(): void {
    const mainScene = this.scene.get('MainScene');
    if (!mainScene) return;

    // Health changes
    mainScene.events.on('healthChanged', (data: { health: number; maxHealth: number }) => {
      this.updateHearts(data.health);
    });

    // Score changes
    mainScene.events.on('scoreChanged', (data: { score: number }) => {
      this.updateScore(data.score);
    });

    // Level start
    mainScene.events.on('levelStart', (data: { levelName: string }) => {
      if (!this.levelText || !this.levelText.scene) return;
      this.levelText.setText(data.levelName);
    });

    // Time updates
    mainScene.events.on('timeUpdated', (data: { elapsedTime: number }) => {
      this.updateTime(data.elapsedTime);
    });

    // Power-up activated
    mainScene.events.on('powerUpActivated', (data: { type: string; duration: number }) => {
      this.showPowerUp(data.type, data.duration);
    });

    // Power-up tick
    mainScene.events.on('powerUpTick', (data: { remaining: number }) => {
      this.updatePowerUpTimer(data.remaining);
    });

    // Power-up expired
    mainScene.events.on('powerUpExpired', () => {
      this.hidePowerUp();
    });

    // Boss start
    mainScene.events.on('bossStart', (data: { health: number; maxHealth: number }) => {
      this.showBossHealth(data.health, data.maxHealth);
    });

    // Boss damaged
    mainScene.events.on('bossDamaged', (data: { health: number; maxHealth: number }) => {
      this.updateBossHealth(data.health, data.maxHealth);
    });

    // Victory / Game Over - hide boss health
    mainScene.events.on('victory', () => {
      if (this.bossHealthContainer && this.bossHealthContainer.scene) {
        this.bossHealthContainer.setVisible(false);
      }
    });

    mainScene.events.on('gameOver', () => {
      if (this.bossHealthContainer && this.bossHealthContainer.scene) {
        this.bossHealthContainer.setVisible(false);
      }
    });
  }

  private updateHearts(health: number): void {
    this.hearts.forEach((heart, index) => {
      // Safety check - sprite may have been destroyed
      if (!heart || !heart.scene) return;

      if (index < health) {
        heart.setTexture('ui_heart_full');
        heart.setAlpha(1);
      } else {
        heart.setTexture('ui_heart_empty');
        heart.setAlpha(0.5);
      }
    });
  }

  private updateScore(score: number): void {
    if (!this.scoreText || !this.scoreText.scene) return;

    this.scoreText.setText(`SCORE: ${score}`);

    // Brief scale pop effect
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.2, to: 1 },
      duration: 150,
      ease: 'Back.easeOut',
    });
  }

  private updateTime(elapsedMs: number): void {
    if (!this.timeText || !this.timeText.scene) return;

    const totalSeconds = Math.floor(elapsedMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    this.timeText.setText(`${minutes}:${seconds.toString().padStart(2, '0')}`);
  }

  private showPowerUp(type: string, duration: number): void {
    if (!this.powerUpIcon || !this.powerUpIcon.scene) return;

    // Use procedural powerup texture based on type
    let textureKey = 'powerup_speed';
    let textColor = THEME.primary;

    switch (type) {
      case 'speed_boost':
        textureKey = 'powerup_speed';
        textColor = THEME.primary;
        break;
      case 'slow_time':
        textureKey = 'powerup_slowtime';
        textColor = '#3b82f6';
        break;
      case 'shield':
        textureKey = 'powerup_shield';
        textColor = THEME.success;
        break;
      case 'rapid_fire':
        textureKey = 'powerup_rapidfire';
        textColor = THEME.danger;
        break;
    }

    this.powerUpIcon.setTexture(textureKey);
    this.powerUpIcon.clearTint();
    this.powerUpTimer.setColor(textColor);
    this.updatePowerUpTimer(duration);
    this.powerUpContainer.setVisible(true);

    // Pulse animation
    this.tweens.add({
      targets: this.powerUpIcon,
      scale: { from: 0.9, to: 1.1 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  private updatePowerUpTimer(remaining: number): void {
    if (!this.powerUpTimer || !this.powerUpTimer.scene) return;

    const seconds = Math.ceil(remaining / 1000);
    this.powerUpTimer.setText(`${seconds}s`);

    // Flash warning when low
    if (seconds <= 3) {
      this.powerUpTimer.setColor(THEME.danger);
    }
  }

  private hidePowerUp(): void {
    if (!this.powerUpContainer || !this.powerUpContainer.scene) return;

    this.powerUpContainer.setVisible(false);
    this.tweens.killTweensOf(this.powerUpIcon);
  }

  private showBossHealth(health: number, maxHealth: number): void {
    if (!this.bossHealthContainer || !this.bossHealthContainer.scene) return;

    this.bossHealthContainer.setVisible(true);
    this.updateBossHealth(health, maxHealth);

    // Intro animation
    this.bossHealthContainer.setAlpha(0);
    this.bossHealthContainer.y = 40;
    this.tweens.add({
      targets: this.bossHealthContainer,
      alpha: 1,
      y: 60,
      duration: 500,
      ease: 'Back.easeOut',
    });
  }

  private updateBossHealth(health: number, maxHealth: number): void {
    if (!this.bossHealthBar || !this.bossHealthBar.scene) return;

    const percent = health / maxHealth;
    const targetWidth = 192 * percent;

    this.tweens.add({
      targets: this.bossHealthBar,
      width: targetWidth,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    // Flash red on damage
    if (this.cameras.main) {
      this.cameras.main.flash(100, 239, 68, 68, true);
    }
  }
}
