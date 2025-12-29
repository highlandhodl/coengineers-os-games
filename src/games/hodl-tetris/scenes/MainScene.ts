/**
 * MainScene
 * Core gameplay scene for HODL Tetris.
 * Handles piece movement, rotation, collision, line clearing, and scoring.
 */

import Phaser from 'phaser';
import {
  GRID_CONFIG,
  PLAYFIELD_X,
  PLAYFIELD_Y,
  TETROMINO_COLORS,
  SCORE_CONFIG,
  SPEED_BY_LEVEL,
  LINES_PER_LEVEL,
  LOCK_DELAY,
  AUTO_REPEAT_DELAY,
  AUTO_REPEAT_RATE,
  getShape,
  getKickTable,
  getSpeedForLevel,
  getSpawnPosition,
} from '../config';
import type {
  GamePhase,
  GameEventHandlers,
  Tetromino,
  TetrominoType,
  Playfield,
  RotationState,
  RotationKey,
} from '../types';
import { UIScene } from './UIScene';

export class MainScene extends Phaser.Scene {
  // Game state
  private phase: GamePhase = 'ready';
  private score = 0;
  private level = 1;
  private linesCleared = 0;
  private isMuted = false;

  // Playfield
  private playfield: Playfield = [];
  private playfieldSprites: (Phaser.GameObjects.Image | null)[][] = [];

  // Current piece
  private currentPiece: Tetromino | null = null;
  private currentPieceSprites: Phaser.GameObjects.Image[] = [];
  private ghostPieceSprites: Phaser.GameObjects.Image[] = [];

  // Next and hold pieces
  private nextPiece: Tetromino | null = null;
  private heldPiece: Tetromino | null = null;
  private holdUsedThisTurn = false;

  // Timing
  private dropTimer = 0;
  private dropSpeed = SPEED_BY_LEVEL[0];
  private lockTimer = 0;
  private isLocking = false;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    z: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    c: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
  };
  private autoRepeatTimer = 0;
  private autoRepeatDirection: 'left' | 'right' | null = null;
  private softDropActive = false;

  // Touch input
  private swipeStartPos: { x: number; y: number } | null = null;

  // Event handlers
  private eventHandlers: GameEventHandlers = {};

  // Audio
  private sounds: Record<string, Phaser.Sound.BaseSound> = {};
  private backgroundMusic: Phaser.Sound.BaseSound | null = null;

  // Bag randomizer
  private bag: TetrominoType[] = [];

  constructor() {
    super({ key: 'MainScene' });
  }

  create(): void {
    // Initialize playfield
    this.playfield = this.createEmptyPlayfield();
    this.initializePlayfieldSprites();

    // Create grid
    this.add.image(PLAYFIELD_X, PLAYFIELD_Y, 'playfield_grid')
      .setOrigin(0, 0);

    // Initialize input
    this.setupKeyboardInput();
    this.setupTouchInput();

    // Load audio
    this.loadAudio();

    // Launch UI scene
    this.scene.launch('UIScene');

    // Wait for UIScene to be ready before starting game
    const uiScene = this.scene.get('UIScene');
    uiScene.events.once('ui-ready', () => {
      this.startGame();
    });
  }

  update(_time: number, delta: number): void {
    if (this.phase !== 'playing') return;

    // Handle auto-repeat for horizontal movement
    this.handleAutoRepeat(delta);

    // Handle gravity drop
    this.handleGravity(delta);

    // Handle lock delay
    this.handleLockDelay(delta);
  }

  // ==================== Playfield Methods ====================

  private createEmptyPlayfield(): Playfield {
    return Array(GRID_CONFIG.rows).fill(null).map(() =>
      Array(GRID_CONFIG.cols).fill(null).map(() => ({
        filled: false,
        color: null,
      }))
    );
  }

  private initializePlayfieldSprites(): void {
    this.playfieldSprites = Array(GRID_CONFIG.rows).fill(null).map(() =>
      Array(GRID_CONFIG.cols).fill(null)
    );
  }

  private renderPlayfield(): void {
    // Clear existing sprites
    for (let row = 0; row < GRID_CONFIG.rows; row++) {
      for (let col = 0; col < GRID_CONFIG.cols; col++) {
        if (this.playfieldSprites[row][col]) {
          this.playfieldSprites[row][col]!.destroy();
          this.playfieldSprites[row][col] = null;
        }
      }
    }

    // Create sprites for filled cells
    for (let row = 0; row < GRID_CONFIG.rows; row++) {
      for (let col = 0; col < GRID_CONFIG.cols; col++) {
        const cell = this.playfield[row][col];
        if (cell.filled && cell.color) {
          const x = PLAYFIELD_X + col * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;
          const y = PLAYFIELD_Y + row * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;

          // Find the piece type from color
          const type = this.getTypeFromColor(cell.color);
          const sprite = this.add.image(x, y, `block_locked_${type}`);
          this.playfieldSprites[row][col] = sprite;
        }
      }
    }
  }

  private getTypeFromColor(color: string): TetrominoType {
    for (const [type, c] of Object.entries(TETROMINO_COLORS)) {
      if (c === color) return type as TetrominoType;
    }
    return 'I'; // Default fallback
  }

  // ==================== Piece Spawn System ====================

  private getRandomPiece(): TetrominoType {
    // 7-bag randomizer for fair distribution
    if (this.bag.length === 0) {
      this.bag = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
      // Fisher-Yates shuffle
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop()!;
  }

  private spawnPiece(): boolean {
    // Get next piece type
    const type = this.nextPiece ? this.nextPiece.type : this.getRandomPiece();
    const spawnPos = getSpawnPosition();

    // Create new piece
    const piece: Tetromino = {
      type,
      rotation: 0,
      position: { x: spawnPos.x, y: spawnPos.y },
      color: TETROMINO_COLORS[type],
    };

    // Check if spawn position is valid
    if (!this.canPlacePiece(piece, piece.position.x, piece.position.y)) {
      // Game over - can't spawn
      return false;
    }

    this.currentPiece = piece;

    // Prepare next piece
    const nextType = this.getRandomPiece();
    this.nextPiece = {
      type: nextType,
      rotation: 0,
      position: { x: 0, y: 0 },
      color: TETROMINO_COLORS[nextType],
    };

    // Reset hold usage for new piece
    this.holdUsedThisTurn = false;

    // Update UI
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene) {
      uiScene.updateNextPiece(this.nextPiece.type);
      uiScene.setHoldButtonDisabled(false);
    }

    // Render current piece
    this.renderCurrentPiece();
    this.renderGhostPiece();

    return true;
  }

  private renderCurrentPiece(): void {
    // Clear existing sprites
    this.currentPieceSprites.forEach(sprite => sprite.destroy());
    this.currentPieceSprites = [];

    if (!this.currentPiece) return;

    const shape = getShape(this.currentPiece.type, this.currentPiece.rotation);
    const { x: pieceX, y: pieceY } = this.currentPiece.position;

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (shape[row][col] === 1) {
          const gridX = pieceX + col;
          const gridY = pieceY + row;

          // Only render if on screen
          if (gridY >= 0) {
            const x = PLAYFIELD_X + gridX * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;
            const y = PLAYFIELD_Y + gridY * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;

            const sprite = this.add.image(x, y, `block_${this.currentPiece.type}`);
            this.currentPieceSprites.push(sprite);
          }
        }
      }
    }
  }

  private renderGhostPiece(): void {
    // Clear existing ghost sprites
    this.ghostPieceSprites.forEach(sprite => sprite.destroy());
    this.ghostPieceSprites = [];

    if (!this.currentPiece) return;

    // Find ghost position (hard drop position)
    const ghostY = this.findHardDropPosition();
    if (ghostY === this.currentPiece.position.y) return; // Don't show if same position

    const shape = getShape(this.currentPiece.type, this.currentPiece.rotation);
    const pieceX = this.currentPiece.position.x;

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (shape[row][col] === 1) {
          const gridX = pieceX + col;
          const gridY = ghostY + row;

          if (gridY >= 0) {
            const x = PLAYFIELD_X + gridX * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;
            const y = PLAYFIELD_Y + gridY * GRID_CONFIG.cellSize + GRID_CONFIG.cellSize / 2;

            const sprite = this.add.image(x, y, `ghost_${this.currentPiece.type}`)
              .setAlpha(0.4);
            this.ghostPieceSprites.push(sprite);
          }
        }
      }
    }
  }

  // ==================== Collision Detection ====================

  private canPlacePiece(piece: Tetromino, x: number, y: number): boolean {
    const shape = getShape(piece.type, piece.rotation);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (shape[row][col] === 1) {
          const gridX = x + col;
          const gridY = y + row;

          // Check horizontal bounds
          if (gridX < 0 || gridX >= GRID_CONFIG.cols) {
            return false;
          }

          // Check bottom bound
          if (gridY >= GRID_CONFIG.rows) {
            return false;
          }

          // Check collision with existing blocks (only if on screen)
          if (gridY >= 0 && this.playfield[gridY][gridX].filled) {
            return false;
          }
        }
      }
    }

    return true;
  }

  // ==================== Piece Movement ====================

  movePiece(dx: number, dy: number): boolean {
    if (!this.currentPiece || this.phase !== 'playing') return false;

    const newX = this.currentPiece.position.x + dx;
    const newY = this.currentPiece.position.y + dy;

    if (this.canPlacePiece(this.currentPiece, newX, newY)) {
      this.currentPiece.position.x = newX;
      this.currentPiece.position.y = newY;

      // Reset lock timer if moving horizontally while locking
      if (dx !== 0 && this.isLocking) {
        this.lockTimer = 0;
      }

      this.renderCurrentPiece();
      this.renderGhostPiece();

      if (dx !== 0) {
        this.playSound('sfx_move');
      }

      return true;
    }

    return false;
  }

  // ==================== Piece Rotation with SRS Wall Kicks ====================

  rotatePiece(clockwise: boolean): boolean {
    if (!this.currentPiece || this.phase !== 'playing') return false;

    const oldRotation = this.currentPiece.rotation;
    const newRotation = clockwise
      ? ((oldRotation + 1) % 4) as RotationState
      : ((oldRotation + 3) % 4) as RotationState;

    // Try rotation with wall kicks
    const kickResult = this.tryWallKick(this.currentPiece, oldRotation, newRotation, clockwise);

    if (kickResult) {
      this.currentPiece.rotation = newRotation;
      this.currentPiece.position.x += kickResult[0];
      this.currentPiece.position.y += kickResult[1];

      // Reset lock timer when rotating while locking
      if (this.isLocking) {
        this.lockTimer = 0;
      }

      this.renderCurrentPiece();
      this.renderGhostPiece();
      this.playSound('sfx_rotate');

      return true;
    }

    return false;
  }

  private tryWallKick(
    piece: Tetromino,
    fromRot: number,
    toRot: number,
    _clockwise: boolean
  ): [number, number] | null {
    const rotationNames = ['0', 'R', '2', 'L'];
    const fromName = rotationNames[fromRot];
    const toName = rotationNames[toRot];
    const kickKey = `${fromName}->${toName}` as RotationKey;

    const kickTable = getKickTable(piece.type);
    const kicks = kickTable[kickKey];

    if (!kicks) return null;

    // Create a test piece with new rotation
    const testPiece: Tetromino = {
      ...piece,
      rotation: toRot as RotationState,
    };

    // Try each kick offset
    for (const [dx, dy] of kicks) {
      const newX = piece.position.x + dx;
      const newY = piece.position.y - dy; // Note: SRS uses inverted Y

      if (this.canPlacePiece(testPiece, newX, newY)) {
        return [dx, -dy];
      }
    }

    return null;
  }

  // ==================== Piece Locking ====================

  private lockPiece(): void {
    if (!this.currentPiece) return;

    const shape = getShape(this.currentPiece.type, this.currentPiece.rotation);
    const { x: pieceX, y: pieceY } = this.currentPiece.position;

    // Add piece to playfield
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (shape[row][col] === 1) {
          const gridX = pieceX + col;
          const gridY = pieceY + row;

          if (gridY >= 0 && gridY < GRID_CONFIG.rows && gridX >= 0 && gridX < GRID_CONFIG.cols) {
            this.playfield[gridY][gridX] = {
              filled: true,
              color: this.currentPiece.color,
            };
          }
        }
      }
    }

    // Clear current piece sprites
    this.currentPieceSprites.forEach(sprite => sprite.destroy());
    this.currentPieceSprites = [];
    this.ghostPieceSprites.forEach(sprite => sprite.destroy());
    this.ghostPieceSprites = [];

    this.currentPiece = null;
    this.isLocking = false;
    this.lockTimer = 0;

    this.playSound('sfx_lock');

    // Check for line clears
    this.checkLineClears();

    // Render updated playfield
    this.renderPlayfield();

    // Spawn next piece
    if (!this.spawnPiece()) {
      this.gameOver();
    }
  }

  // ==================== Line Clearing ====================

  private checkLineClears(): void {
    const linesToClear: number[] = [];

    for (let row = 0; row < GRID_CONFIG.rows; row++) {
      let complete = true;
      for (let col = 0; col < GRID_CONFIG.cols; col++) {
        if (!this.playfield[row][col].filled) {
          complete = false;
          break;
        }
      }
      if (complete) {
        linesToClear.push(row);
      }
    }

    if (linesToClear.length > 0) {
      this.clearLines(linesToClear);
    }
  }

  private clearLines(rows: number[]): void {
    const numLines = rows.length;
    const isTetris = numLines === 4;

    // Remove the lines
    for (const row of rows.sort((a, b) => b - a)) {
      this.playfield.splice(row, 1);
      // Add empty row at top
      this.playfield.unshift(
        Array(GRID_CONFIG.cols).fill(null).map(() => ({ filled: false, color: null }))
      );
    }

    // Update score
    const lineScores = [0, SCORE_CONFIG.single, SCORE_CONFIG.double, SCORE_CONFIG.triple, SCORE_CONFIG.tetris];
    const points = (lineScores[numLines] || 0) * this.level;
    this.score += points;

    // Update lines cleared
    this.linesCleared += numLines;

    // Check for level up
    const newLevel = Math.floor(this.linesCleared / LINES_PER_LEVEL) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      this.dropSpeed = getSpeedForLevel(this.level);
      this.playSound('sfx_level_up');
    }

    // Play sound
    if (isTetris) {
      this.playSound('sfx_tetris');
    } else {
      this.playSound('sfx_line_clear');
    }

    // Update UI
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene) {
      uiScene.updateScore(this.score);
      uiScene.updateLevel(this.level);
      uiScene.updateLines(this.linesCleared);
    }

    // Emit events
    if (this.eventHandlers.onScoreUpdated) {
      this.eventHandlers.onScoreUpdated({
        score: this.score,
        linesCleared: this.linesCleared,
        level: this.level,
      });
    }

    if (this.eventHandlers.onLinesCleared) {
      this.eventHandlers.onLinesCleared({
        count: numLines,
        isTetris,
      });
    }
  }

  // ==================== Drop Methods ====================

  softDrop(): void {
    if (this.movePiece(0, 1)) {
      this.score += SCORE_CONFIG.softDropPerRow;
      this.dropTimer = 0; // Reset drop timer
    }
  }

  hardDrop(): void {
    if (!this.currentPiece || this.phase !== 'playing') return;

    const startY = this.currentPiece.position.y;
    const targetY = this.findHardDropPosition();
    const distance = targetY - startY;

    // Move to target position
    this.currentPiece.position.y = targetY;
    this.score += distance * SCORE_CONFIG.hardDropPerRow;

    this.renderCurrentPiece();

    // Immediately lock
    this.lockPiece();
  }

  private findHardDropPosition(): number {
    if (!this.currentPiece) return 0;

    let y = this.currentPiece.position.y;
    while (this.canPlacePiece(this.currentPiece, this.currentPiece.position.x, y + 1)) {
      y++;
    }
    return y;
  }

  // ==================== Hold Piece ====================

  holdPiece(): void {
    if (!this.currentPiece || this.holdUsedThisTurn || this.phase !== 'playing') return;

    const currentType = this.currentPiece.type;

    // Clear current piece sprites
    this.currentPieceSprites.forEach(sprite => sprite.destroy());
    this.currentPieceSprites = [];
    this.ghostPieceSprites.forEach(sprite => sprite.destroy());
    this.ghostPieceSprites = [];

    if (this.heldPiece) {
      // Swap with held piece
      const heldType = this.heldPiece.type;
      this.heldPiece = {
        type: currentType,
        rotation: 0,
        position: { x: 0, y: 0 },
        color: TETROMINO_COLORS[currentType],
      };

      // Spawn held piece
      const spawnPos = getSpawnPosition();
      this.currentPiece = {
        type: heldType,
        rotation: 0,
        position: { x: spawnPos.x, y: spawnPos.y },
        color: TETROMINO_COLORS[heldType],
      };
    } else {
      // Store current piece and spawn next
      this.heldPiece = {
        type: currentType,
        rotation: 0,
        position: { x: 0, y: 0 },
        color: TETROMINO_COLORS[currentType],
      };

      this.currentPiece = null;
      this.spawnPiece();
    }

    this.holdUsedThisTurn = true;

    // Update UI
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene) {
      uiScene.updateHoldPiece(this.heldPiece?.type || null, true);
      uiScene.setHoldButtonDisabled(true);
    }

    this.renderCurrentPiece();
    this.renderGhostPiece();
  }

  // ==================== Game Loop Helpers ====================

  private handleGravity(delta: number): void {
    if (!this.currentPiece || this.isLocking) return;

    this.dropTimer += delta;
    const speed = this.softDropActive ? this.dropSpeed / 20 : this.dropSpeed;

    if (this.dropTimer >= speed) {
      this.dropTimer = 0;

      if (!this.movePiece(0, 1)) {
        // Piece landed, start lock delay
        this.isLocking = true;
        this.lockTimer = 0;
      }
    }
  }

  private handleLockDelay(delta: number): void {
    if (!this.isLocking || !this.currentPiece) return;

    this.lockTimer += delta;

    // Check if piece can still move down (in case player moved it)
    if (this.canPlacePiece(this.currentPiece, this.currentPiece.position.x, this.currentPiece.position.y + 1)) {
      this.isLocking = false;
      this.lockTimer = 0;
      return;
    }

    if (this.lockTimer >= LOCK_DELAY) {
      this.lockPiece();
    }
  }

  private handleAutoRepeat(delta: number): void {
    if (this.autoRepeatDirection) {
      this.autoRepeatTimer += delta;

      if (this.autoRepeatTimer >= AUTO_REPEAT_RATE) {
        this.autoRepeatTimer = 0;
        const dx = this.autoRepeatDirection === 'left' ? -1 : 1;
        this.movePiece(dx, 0);
      }
    }
  }

  // ==================== Input Setup ====================

  private setupKeyboardInput(): void {
    if (!this.input.keyboard) return;

    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = {
      z: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      x: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      c: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      p: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      esc: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };

    // Left arrow
    this.cursors.left.on('down', () => {
      if (this.phase === 'playing') {
        this.movePiece(-1, 0);
        this.autoRepeatDirection = 'left';
        this.autoRepeatTimer = -AUTO_REPEAT_DELAY;
      }
    });
    this.cursors.left.on('up', () => {
      if (this.autoRepeatDirection === 'left') {
        this.autoRepeatDirection = null;
      }
    });

    // Right arrow
    this.cursors.right.on('down', () => {
      if (this.phase === 'playing') {
        this.movePiece(1, 0);
        this.autoRepeatDirection = 'right';
        this.autoRepeatTimer = -AUTO_REPEAT_DELAY;
      }
    });
    this.cursors.right.on('up', () => {
      if (this.autoRepeatDirection === 'right') {
        this.autoRepeatDirection = null;
      }
    });

    // Down arrow (soft drop)
    this.cursors.down.on('down', () => {
      if (this.phase === 'playing') {
        this.softDropActive = true;
        this.softDrop();
      }
    });
    this.cursors.down.on('up', () => {
      this.softDropActive = false;
    });

    // Up arrow (rotate clockwise)
    this.cursors.up.on('down', () => {
      if (this.phase === 'playing') {
        this.rotatePiece(true);
      }
    });

    // Z (rotate counter-clockwise)
    this.keys.z.on('down', () => {
      if (this.phase === 'playing') {
        this.rotatePiece(false);
      }
    });

    // X (rotate clockwise)
    this.keys.x.on('down', () => {
      if (this.phase === 'playing') {
        this.rotatePiece(true);
      }
    });

    // Space (hard drop)
    this.keys.space.on('down', () => {
      if (this.phase === 'playing') {
        this.hardDrop();
      }
    });

    // C or Shift (hold)
    this.keys.c.on('down', () => {
      if (this.phase === 'playing') {
        this.holdPiece();
      }
    });
    this.keys.shift.on('down', () => {
      if (this.phase === 'playing') {
        this.holdPiece();
      }
    });

    // P or ESC (pause)
    this.keys.p.on('down', () => {
      if (this.phase === 'playing') {
        this.pauseGame();
      }
    });
    this.keys.esc.on('down', () => {
      if (this.phase === 'playing') {
        this.pauseGame();
      }
    });
  }

  private setupTouchInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // Ignore if clicking on UI elements
      if (pointer.x > PLAYFIELD_X + GRID_CONFIG.cols * GRID_CONFIG.cellSize + 10) return;

      this.swipeStartPos = { x: pointer.x, y: pointer.y };
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.swipeStartPos || this.phase !== 'playing') return;

      const dx = pointer.x - this.swipeStartPos.x;
      const dy = pointer.y - this.swipeStartPos.y;
      const threshold = 30;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
        // Horizontal swipe
        const moveDir = dx > 0 ? 1 : -1;
        const moves = Math.floor(Math.abs(dx) / 40);
        for (let i = 0; i < Math.max(1, moves); i++) {
          this.movePiece(moveDir, 0);
        }
      } else if (Math.abs(dy) > threshold) {
        if (dy > 0) {
          // Swipe down - soft drop
          this.softDrop();
        } else {
          // Swipe up - hard drop
          this.hardDrop();
        }
      } else {
        // Tap - rotate
        this.rotatePiece(true);
      }

      this.swipeStartPos = null;
    });
  }

  // ==================== Audio ====================

  private loadAudio(): void {
    const soundKeys = ['sfx_move', 'sfx_rotate', 'sfx_lock', 'sfx_line_clear', 'sfx_tetris', 'sfx_level_up', 'sfx_game_over'];

    soundKeys.forEach(key => {
      if (this.cache.audio.exists(key)) {
        this.sounds[key] = this.sound.add(key, { volume: 0.5 });
      }
    });

    // Load background music separately with loop
    if (this.cache.audio.exists('music_background')) {
      this.backgroundMusic = this.sound.add('music_background', {
        loop: true,
        volume: 0.3,
      });
    }
  }

  private startBackgroundMusic(): void {
    try {
      if (this.backgroundMusic && !this.backgroundMusic.isPlaying) {
        this.backgroundMusic.play();
      }
    } catch (e) {
      // Audio not ready yet
    }
  }

  private stopBackgroundMusic(): void {
    if (this.backgroundMusic && this.backgroundMusic.isPlaying) {
      this.backgroundMusic.stop();
    }
  }

  private playSound(key: string): void {
    if (this.isMuted || !this.sounds[key]) return;
    this.sounds[key].play();
  }

  // ==================== Game Control ====================

  private startGame(): void {
    this.phase = 'playing';
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.dropSpeed = getSpeedForLevel(1);
    this.playfield = this.createEmptyPlayfield();
    this.initializePlayfieldSprites();
    this.bag = [];
    this.heldPiece = null;
    this.holdUsedThisTurn = false;

    // Initialize next piece
    const nextType = this.getRandomPiece();
    this.nextPiece = {
      type: nextType,
      rotation: 0,
      position: { x: 0, y: 0 },
      color: TETROMINO_COLORS[nextType],
    };

    this.renderPlayfield();
    this.spawnPiece();

    // Update UI
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene) {
      uiScene.updateScore(0);
      uiScene.updateLevel(1);
      uiScene.updateLines(0);
      uiScene.updateHoldPiece(null, false);
    }

    // Start background music
    this.startBackgroundMusic();

    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase: 'playing' });
    }
  }

  pauseGame(): void {
    if (this.phase !== 'playing') return;

    this.phase = 'paused';

    if (this.eventHandlers.onShowPauseMenu) {
      this.eventHandlers.onShowPauseMenu();
    }

    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase: 'paused' });
    }
  }

  resumeGame(): void {
    if (this.phase !== 'paused') return;

    this.phase = 'playing';

    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase: 'playing' });
    }
  }

  restartGame(): void {
    // Clear current piece sprites
    this.currentPieceSprites.forEach(sprite => sprite.destroy());
    this.currentPieceSprites = [];
    this.ghostPieceSprites.forEach(sprite => sprite.destroy());
    this.ghostPieceSprites = [];

    // Clear playfield sprites
    for (let row = 0; row < GRID_CONFIG.rows; row++) {
      for (let col = 0; col < GRID_CONFIG.cols; col++) {
        if (this.playfieldSprites[row]?.[col]) {
          this.playfieldSprites[row][col]!.destroy();
        }
      }
    }

    this.currentPiece = null;
    this.nextPiece = null;

    this.startGame();
  }

  private gameOver(): void {
    this.phase = 'gameover';
    this.stopBackgroundMusic();
    this.playSound('sfx_game_over');

    if (this.eventHandlers.onGameEnded) {
      this.eventHandlers.onGameEnded({
        finalScore: this.score,
        linesCleared: this.linesCleared,
        level: this.level,
        isNewHighScore: false, // Will be determined by React component
      });
    }

    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase: 'gameover' });
    }
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    this.sound.mute = this.isMuted;
  }

  // ==================== Public Methods ====================

  setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }

  getCurrentPhase(): GamePhase {
    return this.phase;
  }

  getScore(): number {
    return this.score;
  }

  getLevel(): number {
    return this.level;
  }

  getLinesCleared(): number {
    return this.linesCleared;
  }

  isMutedState(): boolean {
    return this.isMuted;
  }
}
