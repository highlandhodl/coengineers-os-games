/**
 * UIScene
 * HUD overlay for score display and power-up indicators.
 * Runs parallel to MainScene.
 */

import Phaser from 'phaser';
import { CANVAS_CONFIG, THEME, POWERUP_CONFIG } from '../config';
import type { PowerUpType, ScoreUpdatedPayload, PowerUpActivatedPayload } from '../types';

export class UIScene extends Phaser.Scene {
  private playerScoreText!: Phaser.GameObjects.Text;
  private opponentScoreText!: Phaser.GameObjects.Text;
  private powerUpIndicator!: Phaser.GameObjects.Container;
  private powerUpIcon!: Phaser.GameObjects.Graphics;
  private powerUpBar!: Phaser.GameObjects.Graphics;
  private powerUpLabel!: Phaser.GameObjects.Text;
  private activePowerUp: PowerUpType | null = null;
  private powerUpDuration = 0;
  private powerUpStartTime = 0;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    const centerX = CANVAS_CONFIG.width / 2;

    // Score display - Hodl (left) in bitcoin orange, Terminal (right) in purple
    this.playerScoreText = this.add.text(centerX - 100, 30, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '48px',
      color: THEME.bitcoinOrange,
    });
    this.playerScoreText.setOrigin(0.5);

    // Center divider
    this.add.text(centerX, 30, ':', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '48px',
      color: THEME.white,
    }).setOrigin(0.5);

    this.opponentScoreText = this.add.text(centerX + 100, 30, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '48px',
      color: THEME.purple,
    });
    this.opponentScoreText.setOrigin(0.5);

    // Dashed center line with bitcoin orange
    const graphics = this.add.graphics();
    graphics.lineStyle(2, 0xf7931a, 0.3);
    for (let y = 0; y < CANVAS_CONFIG.height; y += 20) {
      graphics.moveTo(centerX, y);
      graphics.lineTo(centerX, y + 10);
    }
    graphics.strokePath();

    // Power-up indicator (hidden by default)
    this.createPowerUpIndicator();

    // Listen for game events from MainScene
    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('scoreUpdated', this.handleScoreUpdate, this);
    mainScene.events.on('powerUpActivated', this.handlePowerUpActivated, this);
    mainScene.events.on('powerUpExpired', this.handlePowerUpExpired, this);
  }

  private createPowerUpIndicator(): void {
    this.powerUpIndicator = this.add.container(CANVAS_CONFIG.width / 2, CANVAS_CONFIG.height - 40);
    this.powerUpIndicator.setVisible(false);

    // Background bar
    const bg = this.add.graphics();
    bg.fillStyle(0x111111, 0.8);
    bg.fillRoundedRect(-80, -15, 160, 30, 8);
    this.powerUpIndicator.add(bg);

    // Power-up icon
    this.powerUpIcon = this.add.graphics();
    this.powerUpIndicator.add(this.powerUpIcon);

    // Duration bar
    this.powerUpBar = this.add.graphics();
    this.powerUpIndicator.add(this.powerUpBar);

    // Label
    this.powerUpLabel = this.add.text(0, 0, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.white,
    });
    this.powerUpLabel.setOrigin(0.5);
    this.powerUpIndicator.add(this.powerUpLabel);
  }

  private handleScoreUpdate(payload: ScoreUpdatedPayload): void {
    this.playerScoreText.setText(payload.playerScore.toString());
    this.opponentScoreText.setText(payload.opponentScore.toString());

    // Flash effect on score
    const scoringText = payload.scoringPlayer === 'player'
      ? this.playerScoreText
      : this.opponentScoreText;

    this.tweens.add({
      targets: scoringText,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 150,
      yoyo: true,
      ease: 'Power2',
    });
  }

  private handlePowerUpActivated(payload: PowerUpActivatedPayload): void {
    this.activePowerUp = payload.type;
    this.powerUpDuration = payload.duration;
    this.powerUpStartTime = Date.now();
    this.powerUpIndicator.setVisible(true);

    // Update icon color and label
    const color = POWERUP_CONFIG.colors[payload.type];
    this.powerUpIcon.clear();
    this.powerUpIcon.fillStyle(parseInt(color.replace('#', ''), 16));
    this.powerUpIcon.fillCircle(-60, 0, 8);

    const labels: Record<PowerUpType, string> = {
      speed_boost: 'SPEED+',
      size_increase: 'SIZE+',
      slow_ball: 'SLOW',
    };
    this.powerUpLabel.setText(labels[payload.type]);
    this.powerUpLabel.setX(10);
  }

  private handlePowerUpExpired(): void {
    this.activePowerUp = null;
    this.powerUpIndicator.setVisible(false);
  }

  update(): void {
    // Update power-up duration bar
    if (this.activePowerUp) {
      const elapsed = Date.now() - this.powerUpStartTime;
      const remaining = Math.max(0, 1 - elapsed / this.powerUpDuration);

      this.powerUpBar.clear();
      this.powerUpBar.fillStyle(parseInt(POWERUP_CONFIG.colors[this.activePowerUp].replace('#', ''), 16));
      this.powerUpBar.fillRect(-40, -5, 100 * remaining, 10);
    }
  }

  // Public methods to update UI from MainScene
  public updateScores(playerScore: number, opponentScore: number): void {
    this.playerScoreText.setText(playerScore.toString());
    this.opponentScoreText.setText(opponentScore.toString());
  }
}
