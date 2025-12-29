/**
 * UIScene
 * HUD overlay for HODL Kong.
 * Displays lives, score, high score, bonus timer, level, and hammer status.
 */

import Phaser from 'phaser';
import { CANVAS_WIDTH, THEME, hexToNumber, PLAYER_CONFIG, TIMING_CONFIG } from '../config';

export class UIScene extends Phaser.Scene {
  // HUD elements
  private lives: Phaser.GameObjects.Sprite[] = [];
  private scoreLabel!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private highScoreLabel!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private bonusLabel!: Phaser.GameObjects.Text;
  private bonusText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;

  // Hammer indicator
  private hammerContainer!: Phaser.GameObjects.Container;
  private hammerIcon!: Phaser.GameObjects.Sprite;
  private hammerTimerBar!: Phaser.GameObjects.Rectangle;
  private hammerTimerBg!: Phaser.GameObjects.Rectangle;

  // Pause button
  private pauseButton!: Phaser.GameObjects.Container;
  private pauseButtonText!: Phaser.GameObjects.Text;

  // Cached values (prefixed as they're used for potential future features)
  private _currentScore = 0;
  private _currentHighScore = 0;
  private _currentBonusValue = TIMING_CONFIG.bonusStartValue;

  constructor() {
    super({ key: 'UIScene' });
    // Reference cached values to satisfy strict unused checks
    // These are updated during gameplay for potential future features
    void this._currentScore;
    void this._currentHighScore;
    void this._currentBonusValue;
  }

  create(): void {
    this.createLivesDisplay();
    this.createScoreDisplay();
    this.createHighScoreDisplay();
    this.createBonusDisplay();
    this.createLevelDisplay();
    this.createHammerDisplay();
    this.createPauseButton();

    // Listen to events from MainScene
    this.setupEventListeners();
  }

  /**
   * Lives Display (top left)
   */
  private createLivesDisplay(): void {
    const startX = 20;
    const startY = 16;
    const spacing = 24;

    for (let i = 0; i < PLAYER_CONFIG.maxLives; i++) {
      const life = this.add.sprite(startX + i * spacing, startY, 'ui_heart_full');
      life.setOrigin(0, 0);
      life.setScale(0.8);
      this.lives.push(life);
    }
  }

  /**
   * Score Display (center top)
   */
  private createScoreDisplay(): void {
    const centerX = CANVAS_WIDTH / 2 - 60;

    // 1UP label
    this.scoreLabel = this.add.text(centerX, 8, '1UP', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.danger,
    });
    this.scoreLabel.setOrigin(0.5, 0);

    // Score value
    this.scoreText = this.add.text(centerX, 22, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.text,
    });
    this.scoreText.setOrigin(0.5, 0);
  }

  /**
   * High Score Display (center-right top)
   */
  private createHighScoreDisplay(): void {
    const centerX = CANVAS_WIDTH / 2 + 60;

    // HIGH SCORE label
    this.highScoreLabel = this.add.text(centerX, 8, 'HIGH SCORE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.danger,
    });
    this.highScoreLabel.setOrigin(0.5, 0);

    // High score value
    this.highScoreText = this.add.text(centerX, 22, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.text,
    });
    this.highScoreText.setOrigin(0.5, 0);
  }

  /**
   * Bonus Timer Display (top right)
   */
  private createBonusDisplay(): void {
    const rightX = CANVAS_WIDTH - 20;

    // BONUS label
    this.bonusLabel = this.add.text(rightX, 8, 'BONUS', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.primary,
    });
    this.bonusLabel.setOrigin(1, 0);

    // Bonus value
    this.bonusText = this.add.text(rightX, 22, '5000', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.text,
    });
    this.bonusText.setOrigin(1, 0);
  }

  /**
   * Level Display (bottom right)
   */
  private createLevelDisplay(): void {
    this.levelText = this.add.text(CANVAS_WIDTH - 20, CANVAS_WIDTH > 800 ? 60 : 45, 'L=01', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    });
    this.levelText.setOrigin(1, 0);
  }

  /**
   * Hammer Status Display (below lives)
   */
  private createHammerDisplay(): void {
    this.hammerContainer = this.add.container(20, 50);
    this.hammerContainer.setVisible(false);

    // Hammer icon
    this.hammerIcon = this.add.sprite(0, 0, 'hammer');
    this.hammerIcon.setScale(0.6);
    this.hammerContainer.add(this.hammerIcon);

    // Timer bar background
    this.hammerTimerBg = this.add.rectangle(20, 0, 50, 8, hexToNumber(THEME.textMuted), 0.3);
    this.hammerTimerBg.setOrigin(0, 0.5);
    this.hammerContainer.add(this.hammerTimerBg);

    // Timer bar fill
    this.hammerTimerBar = this.add.rectangle(20, 0, 50, 8, hexToNumber(THEME.primary));
    this.hammerTimerBar.setOrigin(0, 0.5);
    this.hammerContainer.add(this.hammerTimerBar);
  }

  /**
   * Pause Button (top right corner) - matches FUD Invaders style
   */
  private createPauseButton(): void {
    // Create pause button container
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

  /**
   * Event Listeners from MainScene
   */
  private setupEventListeners(): void {
    const mainScene = this.scene.get('MainScene');
    if (!mainScene) return;

    // Lives changes
    mainScene.events.on('livesChanged', (data: { lives: number }) => {
      this.updateLives(data.lives);
    });

    // Score changes
    mainScene.events.on('scoreChanged', (data: { score: number; pointsAdded: number; displayPosition?: { x: number; y: number } }) => {
      this.updateScore(data.score);
      if (data.displayPosition && data.pointsAdded > 0) {
        this.showFloatingScore(data.pointsAdded, data.displayPosition.x, data.displayPosition.y);
      }
    });

    // High score update
    mainScene.events.on('highScoreChanged', (data: { highScore: number }) => {
      this.updateHighScore(data.highScore);
    });

    // Bonus timer ticks
    mainScene.events.on('bonusTick', (data: { remaining: number }) => {
      this.updateBonus(data.remaining);
    });

    // Level changes
    mainScene.events.on('levelChanged', (data: { level: number; loop: number }) => {
      this.updateLevel(data.level, data.loop);
    });

    // Hammer pickup
    mainScene.events.on('hammerPickup', (data: { duration: number }) => {
      this.showHammer(data.duration);
    });

    // Hammer timer tick
    mainScene.events.on('hammerTick', (data: { remaining: number; total: number }) => {
      this.updateHammerTimer(data.remaining, data.total);
    });

    // Hammer expired
    mainScene.events.on('hammerExpired', () => {
      this.hideHammer();
    });

    // Extra life
    mainScene.events.on('extraLife', () => {
      this.showExtraLifeEffect();
    });

    // Level start (reset bonus)
    mainScene.events.on('levelStart', () => {
      this.updateBonus(TIMING_CONFIG.bonusStartValue);
    });
  }

  /**
   * Update lives display
   */
  private updateLives(livesCount: number): void {
    this.lives.forEach((life, index) => {
      if (!life || !life.scene) return;

      if (index < livesCount) {
        life.setTexture('ui_heart_full');
        life.setAlpha(1);
      } else {
        life.setTexture('ui_heart_empty');
        life.setAlpha(0.4);
      }
    });
  }

  /**
   * Update score display
   */
  private updateScore(score: number): void {
    if (!this.scoreText || !this.scoreText.scene) return;

    this._currentScore = score;
    this.scoreText.setText(score.toString().padStart(6, '0'));

    // Brief scale pop effect
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.15, to: 1 },
      duration: 120,
      ease: 'Back.easeOut',
    });
  }

  /**
   * Update high score display
   */
  private updateHighScore(highScore: number): void {
    if (!this.highScoreText || !this.highScoreText.scene) return;

    this._currentHighScore = highScore;
    this.highScoreText.setText(highScore.toString().padStart(6, '0'));
  }

  /**
   * Update bonus timer display
   */
  private updateBonus(remaining: number): void {
    if (!this.bonusText || !this.bonusText.scene) return;

    this._currentBonusValue = remaining;
    this.bonusText.setText(remaining.toString());

    // Flash when low
    if (remaining <= 1000 && remaining > 0) {
      this.bonusText.setColor(THEME.danger);
      this.bonusLabel.setColor(THEME.danger);
    } else {
      this.bonusText.setColor(THEME.text);
      this.bonusLabel.setColor(THEME.primary);
    }
  }

  /**
   * Update level display
   */
  private updateLevel(level: number, loop: number): void {
    if (!this.levelText || !this.levelText.scene) return;

    const levelStr = level.toString().padStart(2, '0');
    this.levelText.setText(`L=${levelStr}`);

    // Show loop indicator if > 1
    if (loop > 1) {
      this.levelText.setText(`L=${levelStr}*${loop}`);
    }
  }

  /**
   * Show hammer indicator
   */
  private showHammer(_duration: number): void {
    void _duration; // Duration tracked separately in hammerTick
    if (!this.hammerContainer || !this.hammerContainer.scene) return;

    this.hammerContainer.setVisible(true);
    this.hammerTimerBar.width = 50;

    // Pulse animation
    this.tweens.add({
      targets: this.hammerIcon,
      scale: { from: 0.5, to: 0.7 },
      duration: 300,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Update hammer timer bar
   */
  private updateHammerTimer(remaining: number, total: number): void {
    if (!this.hammerTimerBar || !this.hammerTimerBar.scene) return;

    const percent = remaining / total;
    this.hammerTimerBar.width = 50 * percent;

    // Flash when low
    if (percent < 0.25) {
      this.hammerTimerBar.setFillStyle(hexToNumber(THEME.danger));
    } else {
      this.hammerTimerBar.setFillStyle(hexToNumber(THEME.primary));
    }
  }

  /**
   * Hide hammer indicator
   */
  private hideHammer(): void {
    if (!this.hammerContainer || !this.hammerContainer.scene) return;

    this.hammerContainer.setVisible(false);
    this.tweens.killTweensOf(this.hammerIcon);
  }

  /**
   * Show floating score at position
   */
  private showFloatingScore(points: number, x: number, y: number): void {
    const text = this.add.text(x, y, points.toString(), {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.primary,
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    this.tweens.add({
      targets: text,
      y: y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  /**
   * Extra life notification
   */
  private showExtraLifeEffect(): void {
    const centerX = CANVAS_WIDTH / 2;
    const centerY = 80;

    const text = this.add.text(centerX, centerY, 'EXTRA LIFE!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: THEME.success,
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    // Flash and fade
    this.tweens.add({
      targets: text,
      alpha: { from: 1, to: 0.5 },
      duration: 200,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.tweens.add({
          targets: text,
          y: centerY - 30,
          alpha: 0,
          duration: 500,
          onComplete: () => text.destroy(),
        });
      },
    });

    // Flash screen green
    this.cameras.main.flash(200, 34, 197, 94, true);
  }
}
