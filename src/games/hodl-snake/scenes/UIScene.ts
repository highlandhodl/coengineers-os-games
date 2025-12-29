/**
 * UIScene
 * HUD overlay scene for displaying score, length, timer, and notifications.
 * Runs in parallel with MainScene.
 */

import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  WIN_CONFIG,
  SNAKE_CONFIG,
  THEME,
} from '../config';

export class UIScene extends Phaser.Scene {
  // UI Text elements
  private scoreText!: Phaser.GameObjects.Text;
  private lengthText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private milestoneText!: Phaser.GameObjects.Text;

  // D-Pad for mobile (optional)
  private dPadContainer: Phaser.GameObjects.Container | null = null;

  // Current values
  private currentScore = 0;
  private currentLength = SNAKE_CONFIG.startingLength;
  private elapsedTime = 0;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    // Create HUD elements
    this.createScoreDisplay();
    this.createLengthDisplay();
    this.createTimerDisplay();
    this.createMilestoneText();

    // Create D-Pad for all devices (works with touch and mouse)
    this.createDPad();

    // Listen to MainScene events
    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('scoreUpdated', this.updateScore, this);
    mainScene.events.on('lengthUpdated', this.updateLength, this);
    mainScene.events.on('timeUpdated', this.updateTimer, this);
    mainScene.events.on('milestoneReached', this.showMilestone, this);
    mainScene.events.on('promptCollected', this.onPromptCollected, this);

    // Cleanup when scene shuts down
    this.events.on('shutdown', () => {
      mainScene.events.off('scoreUpdated', this.updateScore, this);
      mainScene.events.off('lengthUpdated', this.updateLength, this);
      mainScene.events.off('timeUpdated', this.updateTimer, this);
      mainScene.events.off('milestoneReached', this.showMilestone, this);
      mainScene.events.off('promptCollected', this.onPromptCollected, this);
    });
  }

  private createScoreDisplay(): void {
    // Score label
    this.add.text(10, 10, 'SCORE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });

    // Score value
    this.scoreText = this.add.text(10, 24, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: THEME.primary,
    });
  }

  private createLengthDisplay(): void {
    // Length label (centered)
    const lengthLabel = this.add.text(CANVAS_WIDTH / 2, 10, 'LENGTH', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });
    lengthLabel.setOrigin(0.5, 0);

    // Length value with target
    this.lengthText = this.add.text(
      CANVAS_WIDTH / 2,
      24,
      `${SNAKE_CONFIG.startingLength}/${WIN_CONFIG.targetLength}`,
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: THEME.success,
      }
    );
    this.lengthText.setOrigin(0.5, 0);
  }

  private createTimerDisplay(): void {
    // Timer label (right aligned)
    const timerLabel = this.add.text(CANVAS_WIDTH - 10, 10, 'TIME', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.textMuted,
    });
    timerLabel.setOrigin(1, 0);

    // Timer value with target
    this.timerText = this.add.text(CANVAS_WIDTH - 10, 24, '0:00/3:00', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: THEME.secondary,
    });
    this.timerText.setOrigin(1, 0);
  }

  private createMilestoneText(): void {
    // Centered milestone notification (hidden by default)
    this.milestoneText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 3, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: THEME.primary,
      stroke: THEME.background,
      strokeThickness: 4,
    });
    this.milestoneText.setOrigin(0.5);
    this.milestoneText.setAlpha(0);
    this.milestoneText.setDepth(100);
  }

  private createDPad(): void {
    // Only show d-pad on touch devices (mobile/tablet)
    const isTouchDevice = this.sys.game.device.input.touch;
    if (!isTouchDevice) {
      return;
    }

    const padding = 20;
    const buttonSize = 50;
    const centerX = padding + buttonSize * 1.5;
    const centerY = CANVAS_HEIGHT - padding - buttonSize * 1.5;

    this.dPadContainer = this.add.container(centerX, centerY);

    // Create D-Pad buttons
    const createButton = (offsetX: number, offsetY: number, direction: string, label: string) => {
      const button = this.add.rectangle(
        offsetX,
        offsetY,
        buttonSize,
        buttonSize,
        parseInt(THEME.primary.replace('#', ''), 16),
        0.3
      );
      button.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));
      button.setInteractive();

      const text = this.add.text(offsetX, offsetY, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '16px',
        color: THEME.text,
      });
      text.setOrigin(0.5);

      // Handle touch
      button.on('pointerdown', () => {
        button.setFillStyle(parseInt(THEME.primary.replace('#', ''), 16), 0.6);
        this.emitDirectionInput(direction);
      });

      button.on('pointerup', () => {
        button.setFillStyle(parseInt(THEME.primary.replace('#', ''), 16), 0.3);
      });

      button.on('pointerout', () => {
        button.setFillStyle(parseInt(THEME.primary.replace('#', ''), 16), 0.3);
      });

      return [button, text];
    };

    // Up button
    const upElements = createButton(0, -buttonSize - 5, 'UP', '▲');

    // Down button
    const downElements = createButton(0, buttonSize + 5, 'DOWN', '▼');

    // Left button
    const leftElements = createButton(-buttonSize - 5, 0, 'LEFT', '◄');

    // Right button
    const rightElements = createButton(buttonSize + 5, 0, 'RIGHT', '►');

    // Add all to container
    this.dPadContainer.add([
      ...upElements,
      ...downElements,
      ...leftElements,
      ...rightElements,
    ]);

    // Set depth
    this.dPadContainer.setDepth(50);
    this.dPadContainer.setAlpha(0.8);
  }

  private emitDirectionInput(direction: string): void {
    // Emit to MainScene
    const mainScene = this.scene.get('MainScene');
    mainScene.events.emit('dpadInput', { direction });
  }

  private updateScore(data: { score: number }): void {
    this.currentScore = data.score;
    this.scoreText.setText(this.currentScore.toLocaleString());

    // Flash effect on score update
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.2, to: 1 },
      duration: 200,
    });
  }

  private updateLength(data: { length: number }): void {
    this.currentLength = data.length;
    this.lengthText.setText(`${this.currentLength}/${WIN_CONFIG.targetLength}`);

    // Change color as length increases
    if (this.currentLength >= WIN_CONFIG.targetLength - 2) {
      this.lengthText.setColor(THEME.golden);
    } else if (this.currentLength >= 15) {
      this.lengthText.setColor(THEME.success);
    }

    // Flash effect
    this.tweens.add({
      targets: this.lengthText,
      scale: { from: 1.3, to: 1 },
      duration: 200,
    });
  }

  private updateTimer(data: { elapsedTime: number }): void {
    this.elapsedTime = data.elapsedTime;

    const totalSeconds = Math.floor(this.elapsedTime / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const targetMinutes = Math.floor(WIN_CONFIG.targetTime / 60000);
    const targetSeconds = Math.floor((WIN_CONFIG.targetTime % 60000) / 1000);

    this.timerText.setText(
      `${minutes}:${seconds.toString().padStart(2, '0')}/${targetMinutes}:${targetSeconds.toString().padStart(2, '0')}`
    );

    // Change color as time progresses
    if (this.elapsedTime >= WIN_CONFIG.targetTime - 30000) {
      this.timerText.setColor(THEME.golden);
    } else if (this.elapsedTime >= WIN_CONFIG.targetTime / 2) {
      this.timerText.setColor(THEME.success);
    }
  }

  private showMilestone(data: { length: number; message: string }): void {
    this.milestoneText.setText(data.message);
    this.milestoneText.setAlpha(1);
    this.milestoneText.setScale(0.5);

    // Animate in
    this.tweens.add({
      targets: this.milestoneText,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Hold then fade out
        this.time.delayedCall(1500, () => {
          this.tweens.add({
            targets: this.milestoneText,
            alpha: 0,
            scale: 0.5,
            duration: 300,
          });
        });
      },
    });
  }

  private onPromptCollected(data: { type: string; points: number; newLength: number }): void {
    // Show floating points
    const floatingText = this.add.text(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2 - 30,
      `+${data.points}`,
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: data.type === 'golden' ? '18px' : '14px',
        color: data.type === 'golden' ? THEME.golden : THEME.primary,
        stroke: THEME.background,
        strokeThickness: 3,
      }
    );
    floatingText.setOrigin(0.5);

    // Animate floating up and fading
    this.tweens.add({
      targets: floatingText,
      y: floatingText.y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Cubic.easeOut',
      onComplete: () => floatingText.destroy(),
    });
  }
}
