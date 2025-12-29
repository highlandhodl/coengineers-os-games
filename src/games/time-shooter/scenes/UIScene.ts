/**
 * UIScene
 * HUD overlay for score, lives, and level display.
 * Runs parallel to MainScene.
 */

import Phaser from 'phaser';
import { CANVAS_CONFIG, THEME, RULES_CONFIG, LEVEL_CONFIGS } from '../config';
import type { ClockType } from '../config';

interface ScoreUpdatedPayload {
  score: number;
  pointsAdded: number;
  clockType: ClockType;
}

interface LivesChangedPayload {
  lives: number;
  previousLives: number;
  reason: 'clock_escaped' | 'game_start';
}

interface LevelChangedPayload {
  level: number;
  previousLevel?: number;
}

interface ClockDestroyedPayload {
  clockType: ClockType;
  points: number;
  x: number;
  y: number;
  totalDestroyed: number;
}

export class UIScene extends Phaser.Scene {
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private livesIcons: Phaser.GameObjects.Arc[] = [];
  private currentLevel = 1;
  private clocksDestroyedThisLevel = 0;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    // Score display (top center)
    this.scoreText = this.add.text(CANVAS_CONFIG.width / 2, 30, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '32px',
      color: THEME.bitcoinOrange,
    });
    this.scoreText.setOrigin(0.5);

    // Level display (top left)
    this.levelText = this.add.text(20, 20, 'LEVEL 1', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: THEME.primary,
    });

    // Progress display (below level)
    this.progressText = this.add.text(20, 45, '0/10', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.white,
    });

    // Lives display (top right) - clock icons
    this.createLivesDisplay();

    // Listen for game events from MainScene
    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('scoreUpdated', this.handleScoreUpdate, this);
    mainScene.events.on('livesChanged', this.handleLivesChanged, this);
    mainScene.events.on('levelChanged', this.handleLevelChanged, this);
    mainScene.events.on('clockDestroyed', this.handleClockDestroyed, this);
  }

  private createLivesDisplay(): void {
    const startX = CANVAS_CONFIG.width - 30;
    const y = 30;
    const spacing = 35;

    for (let i = 0; i < RULES_CONFIG.initialLives; i++) {
      const x = startX - i * spacing;

      // Create clock-shaped life icon
      const icon = this.add.arc(x, y, 12, 0, 360, false, parseInt(THEME.livesColor.replace('#', ''), 16));
      icon.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));

      this.livesIcons.push(icon);
    }
  }

  private handleScoreUpdate(payload: ScoreUpdatedPayload): void {
    this.scoreText.setText(payload.score.toString());

    // Flash effect on score
    this.tweens.add({
      targets: this.scoreText,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 100,
      yoyo: true,
      ease: 'Power2',
    });
  }

  private handleLivesChanged(payload: LivesChangedPayload): void {
    // Update lives icons
    this.livesIcons.forEach((icon, index) => {
      const isActive = index < payload.lives;
      icon.setAlpha(isActive ? 1 : 0.2);

      if (!isActive && payload.reason === 'clock_escaped' && index === payload.lives) {
        // Animate the lost life
        this.tweens.add({
          targets: icon,
          scale: 1.5,
          alpha: 0.2,
          duration: 300,
          ease: 'Power2',
          onComplete: () => {
            icon.setScale(1);
          },
        });
      }
    });
  }

  private handleLevelChanged(payload: LevelChangedPayload): void {
    this.currentLevel = payload.level;
    this.clocksDestroyedThisLevel = 0;
    this.levelText.setText(`LEVEL ${payload.level}`);
    this.updateProgressText();

    // Level up animation
    if (payload.previousLevel) {
      this.tweens.add({
        targets: this.levelText,
        scaleX: 1.3,
        scaleY: 1.3,
        duration: 200,
        yoyo: true,
        ease: 'Power2',
      });
    }
  }

  private handleClockDestroyed(payload: ClockDestroyedPayload): void {
    // totalDestroyed is now clocksDestroyedThisLevel from MainScene
    this.clocksDestroyedThisLevel = payload.totalDestroyed;
    this.updateProgressText();
  }

  private updateProgressText(): void {
    const levelConfig = LEVEL_CONFIGS[this.currentLevel - 1];
    if (levelConfig) {
      this.progressText.setText(`${this.clocksDestroyedThisLevel}/${levelConfig.clocksToComplete}`);
    }
  }

  update(): void {
    // HUD updates happen via events
  }
}
