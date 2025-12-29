/**
 * UIScene
 * HUD overlay for FUD Invaders game.
 * Displays score, lives, level, and power-up status.
 */

import Phaser from 'phaser';
import {
  CANVAS_CONFIG,
  THEME,
  PLAYER_CONFIG,
  POWERUP_CONFIG,
} from '../config';
import type { MainScene } from './MainScene';

export class UIScene extends Phaser.Scene {
  // HUD elements
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private powerUpIndicator!: Phaser.GameObjects.Container;
  private powerUpText!: Phaser.GameObjects.Text;
  private powerUpTimerText!: Phaser.GameObjects.Text;
  private livesIcons: Phaser.GameObjects.Arc[] = [];
  private pauseButton!: Phaser.GameObjects.Container;
  private pauseButtonText!: Phaser.GameObjects.Text;

  // State tracking
  private currentScore = 0;
  private currentLives = PLAYER_CONFIG.initialLives;
  private currentLevel = 1;
  private activePowerUp: string | null = null;
  private powerUpEndTime = 0;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    // Create HUD elements
    this.createScoreDisplay();
    this.createLivesDisplay();
    this.createLevelDisplay();
    this.createPowerUpIndicator();
    this.createPauseButton();

    // Listen for events from MainScene
    this.setupEventListeners();
  }

  private createScoreDisplay(): void {
    // Score label
    this.add.text(20, 20, 'SCORE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });

    // Score value
    this.scoreText = this.add.text(20, 35, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.primary,
    });
  }

  private createLivesDisplay(): void {
    // Lives label
    this.add.text(CANVAS_CONFIG.width - 120, 20, 'LIVES', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });

    // Create heart icons for lives
    this.updateLivesIcons();
  }

  private updateLivesIcons(): void {
    // Clear existing icons
    this.livesIcons.forEach(icon => icon.destroy());
    this.livesIcons = [];

    // Create new icons
    for (let i = 0; i < this.currentLives; i++) {
      const icon = this.add.arc(
        CANVAS_CONFIG.width - 110 + i * 25,
        45,
        8,
        0,
        360,
        false,
        parseInt(THEME.danger.replace('#', ''), 16)
      );
      this.livesIcons.push(icon);
    }
  }

  private createLevelDisplay(): void {
    // Level label
    this.add.text(CANVAS_CONFIG.width / 2 - 40, 20, 'LEVEL', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });

    // Level value
    this.levelText = this.add.text(CANVAS_CONFIG.width / 2 - 5, 35, '1', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.text,
    });
  }

  private createPowerUpIndicator(): void {
    // Container for power-up display (hidden by default)
    this.powerUpIndicator = this.add.container(CANVAS_CONFIG.width / 2, CANVAS_CONFIG.height - 40);
    this.powerUpIndicator.setVisible(false);

    // Background bar
    const bar = this.add.rectangle(0, 0, 200, 30, 0x000000, 0.7);
    bar.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));

    // Power-up name
    this.powerUpText = this.add.text(-90, -5, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.text,
    });

    // Timer
    this.powerUpTimerText = this.add.text(60, -5, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.warning,
    });

    this.powerUpIndicator.add([bar, this.powerUpText, this.powerUpTimerText]);
  }

  private createPauseButton(): void {
    // Create pause button container
    this.pauseButton = this.add.container(CANVAS_CONFIG.width - 55, 80);

    // Button background
    const bg = this.add.rectangle(0, 0, 70, 28, 0x000000, 0.6);
    bg.setStrokeStyle(1, parseInt(THEME.primary.replace('#', ''), 16));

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
      const mainScene = this.scene.get('MainScene') as MainScene;
      if (mainScene.getCurrentPhase() === 'playing') {
        mainScene.pauseGame();
      }
    });
  }

  private setupEventListeners(): void {
    // Get MainScene reference
    const mainScene = this.scene.get('MainScene');

    // Listen for score updates
    mainScene.events.on('scoreUpdated', (data: { score: number }) => {
      this.currentScore = data.score;
      this.updateScoreDisplay();
    });

    // Listen for lives updates
    mainScene.events.on('livesUpdated', (data: { lives: number }) => {
      this.currentLives = data.lives;
      this.updateLivesIcons();
    });

    // Listen for level updates
    mainScene.events.on('levelUpdated', (data: { level: number }) => {
      this.currentLevel = data.level;
      this.updateLevelDisplay();
    });

    // Listen for power-up activated
    mainScene.events.on('powerUpActivated', (data: { type: string; duration: number }) => {
      this.showPowerUpIndicator(data.type, data.duration);
    });

    // Listen for power-up expired
    mainScene.events.on('powerUpExpired', () => {
      this.hidePowerUpIndicator();
    });
  }

  private updateScoreDisplay(): void {
    this.scoreText.setText(this.currentScore.toString().padStart(6, '0'));
  }

  private updateLevelDisplay(): void {
    this.levelText.setText(this.currentLevel.toString());
  }

  private showPowerUpIndicator(type: string, duration: number): void {
    this.activePowerUp = type;
    this.powerUpEndTime = this.time.now + duration;

    const config = POWERUP_CONFIG.types[type as keyof typeof POWERUP_CONFIG.types];
    this.powerUpText.setText(config.description.toUpperCase());
    this.powerUpText.setColor(config.color);

    this.powerUpIndicator.setVisible(true);
  }

  private hidePowerUpIndicator(): void {
    this.activePowerUp = null;
    this.powerUpIndicator.setVisible(false);
  }

  update(): void {
    // Update power-up timer
    if (this.activePowerUp && this.powerUpEndTime > 0) {
      const remaining = Math.max(0, Math.ceil((this.powerUpEndTime - this.time.now) / 1000));
      this.powerUpTimerText.setText(`${remaining}s`);

      if (remaining <= 2) {
        // Flash when about to expire
        this.powerUpTimerText.setColor(THEME.danger);
      }
    }
  }

  // Public methods for external updates
  public setScore(score: number): void {
    this.currentScore = score;
    this.updateScoreDisplay();
  }

  public setLives(lives: number): void {
    this.currentLives = lives;
    this.updateLivesIcons();
  }

  public setLevel(level: number): void {
    this.currentLevel = level;
    this.updateLevelDisplay();
  }
}
