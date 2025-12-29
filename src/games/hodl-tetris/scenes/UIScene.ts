/**
 * UIScene
 * Overlay scene for HUD elements (score, level, next piece, hold piece).
 * Runs parallel to MainScene for UI rendering.
 */

import Phaser from 'phaser';
import { THEME, CANVAS_WIDTH, GRID_CONFIG, PLAYFIELD_X, PLAYFIELD_Y, getShape } from '../config';
import type { TetrominoType } from '../types';

export class UIScene extends Phaser.Scene {
  // Text displays
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private linesText!: Phaser.GameObjects.Text;

  // Preview areas
  private nextPieceContainer!: Phaser.GameObjects.Container;
  private holdPieceContainer!: Phaser.GameObjects.Container;
  private nextPieceBlocks: Phaser.GameObjects.Image[] = [];
  private holdPieceBlocks: Phaser.GameObjects.Image[] = [];

  // Labels
  private holdLabel!: Phaser.GameObjects.Text;

  // Touch controls
  private isTouchDevice = false;
  private holdButton!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    // Detect touch device
    this.isTouchDevice = this.sys.game.device.input.touch;

    // Calculate positions
    const playfieldRight = PLAYFIELD_X + GRID_CONFIG.cols * GRID_CONFIG.cellSize;
    const rightPanelX = playfieldRight + 20;

    // Create score display
    this.createScoreDisplay(rightPanelX);

    // Create next piece preview
    this.createNextPiecePreview(rightPanelX);

    // Create hold piece preview
    this.createHoldPiecePreview();

    // Create pause button
    this.createPauseButton();

    // Create touch controls if on touch device
    if (this.isTouchDevice) {
      this.createTouchControls();
    }

    // Signal that UI is ready
    this.events.emit('ui-ready');
  }

  private createScoreDisplay(x: number): void {
    const textStyle = {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.text,
    };

    const labelStyle = {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    };

    // Score
    this.add.text(x, PLAYFIELD_Y, 'SCORE', labelStyle);
    this.scoreText = this.add.text(x, PLAYFIELD_Y + 14, '0', textStyle);

    // Level
    this.add.text(x, PLAYFIELD_Y + 40, 'LEVEL', labelStyle);
    this.levelText = this.add.text(x, PLAYFIELD_Y + 54, '1', textStyle);

    // Lines
    this.add.text(x, PLAYFIELD_Y + 80, 'LINES', labelStyle);
    this.linesText = this.add.text(x, PLAYFIELD_Y + 94, '0', textStyle);
  }

  private createNextPiecePreview(x: number): void {
    const y = PLAYFIELD_Y + 130;

    // Label
    this.add.text(x, y, 'NEXT', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    });

    // Container for next piece blocks
    this.nextPieceContainer = this.add.container(x + 8, y + 18);

    // Create placeholder blocks (will be updated when piece changes)
    for (let i = 0; i < 4; i++) {
      const block = this.add.image(0, 0, 'block_I').setVisible(false);
      this.nextPieceBlocks.push(block);
      this.nextPieceContainer.add(block);
    }
  }

  private createHoldPiecePreview(): void {
    const x = 10;
    const y = PLAYFIELD_Y;

    // Label
    this.holdLabel = this.add.text(x, y, 'HOLD', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.textMuted,
    });

    // Container for hold piece blocks
    this.holdPieceContainer = this.add.container(x + 8, y + 18);

    // Create placeholder blocks
    for (let i = 0; i < 4; i++) {
      const block = this.add.image(0, 0, 'block_I').setVisible(false);
      this.holdPieceBlocks.push(block);
      this.holdPieceContainer.add(block);
    }
  }

  private createPauseButton(): void {
    const primaryColor = parseInt(THEME.primary.replace('#', ''), 16);
    const x = CANVAS_WIDTH - 50;
    const y = 20;

    // Create background rectangle
    const bg = this.add.rectangle(0, 0, 70, 24, 0x000000, 0.6)
      .setStrokeStyle(2, primaryColor, 1);

    // Create text
    const text = this.add.text(0, 0, 'PAUSE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: THEME.primary,
    }).setOrigin(0.5);

    // Create container and add to scene
    this.add.container(x, y, [bg, text]);

    // Make interactive
    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setFillStyle(primaryColor, 0.2);
      text.setColor(THEME.text);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x000000, 0.6);
      text.setColor(THEME.primary);
    });

    bg.on('pointerdown', () => {
      const mainScene = this.scene.get('MainScene') as Phaser.Scene & { pauseGame: () => void };
      if (mainScene && typeof mainScene.pauseGame === 'function') {
        mainScene.pauseGame();
      }
    });
  }

  private createTouchControls(): void {
    // Hold button for mobile
    const holdBtnX = 40;
    const holdBtnY = PLAYFIELD_Y + 80;

    const holdBg = this.add.rectangle(0, 0, 50, 50, parseInt(THEME.primary.replace('#', ''), 16), 0.3)
      .setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16), 0.6);

    const holdText = this.add.text(0, 0, 'HOLD', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6px',
      color: THEME.text,
    }).setOrigin(0.5);

    this.holdButton = this.add.container(holdBtnX, holdBtnY, [holdBg, holdText]);

    holdBg.setInteractive({ useHandCursor: true });
    holdBg.on('pointerdown', () => {
      const mainScene = this.scene.get('MainScene') as Phaser.Scene & { holdPiece: () => void };
      if (mainScene && typeof mainScene.holdPiece === 'function') {
        mainScene.holdPiece();
      }
    });
  }

  // Public methods to update UI
  updateScore(score: number): void {
    this.scoreText.setText(score.toString());
  }

  updateLevel(level: number): void {
    this.levelText.setText(level.toString());
  }

  updateLines(lines: number): void {
    this.linesText.setText(lines.toString());
  }

  updateNextPiece(type: TetrominoType | null): void {
    // Guard against uninitialized state
    if (!this.nextPieceBlocks?.length) return;

    // Hide all blocks first
    this.nextPieceBlocks.forEach(block => block.setVisible(false));

    if (!type) return;

    const shape = getShape(type, 0);
    const blockSize = GRID_CONFIG.cellSize - 2;
    let blockIndex = 0;

    // Find filled cells and position blocks
    for (let row = 0; row < 4 && blockIndex < 4; row++) {
      for (let col = 0; col < 4 && blockIndex < 4; col++) {
        if (shape[row][col] === 1) {
          const block = this.nextPieceBlocks[blockIndex];
          block.setTexture(`block_${type}`);
          block.setPosition(col * blockSize, row * blockSize);
          block.setVisible(true);
          blockIndex++;
        }
      }
    }
  }

  updateHoldPiece(type: TetrominoType | null, disabled: boolean = false): void {
    // Guard against uninitialized state
    if (!this.holdPieceBlocks?.length) return;

    // Hide all blocks first
    this.holdPieceBlocks.forEach(block => block.setVisible(false));

    // Update hold label opacity based on disabled state
    this.holdLabel.setAlpha(disabled ? 0.3 : 1);

    if (!type) return;

    const shape = getShape(type, 0);
    const blockSize = GRID_CONFIG.cellSize - 2;
    let blockIndex = 0;

    // Find filled cells and position blocks
    for (let row = 0; row < 4 && blockIndex < 4; row++) {
      for (let col = 0; col < 4 && blockIndex < 4; col++) {
        if (shape[row][col] === 1) {
          const block = this.holdPieceBlocks[blockIndex];
          block.setTexture(`block_${type}`);
          block.setPosition(col * blockSize, row * blockSize);
          block.setVisible(true);
          block.setAlpha(disabled ? 0.3 : 1);
          blockIndex++;
        }
      }
    }
  }

  // Set hold button disabled state (for touch controls)
  setHoldButtonDisabled(disabled: boolean): void {
    if (this.holdButton) {
      this.holdButton.setAlpha(disabled ? 0.3 : 1);
    }
  }
}
