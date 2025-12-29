/**
 * MainScene
 * Core gameplay scene for Hodl Snake - the snake-style collection game.
 * Features Hodl (honeybadger) as the snake head with prompt collectibles.
 */

import Phaser from 'phaser';
import {
  GRID_CONFIG,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SNAKE_CONFIG,
  SPEED_CONFIG,
  WIN_CONFIG,
  SCORE_CONFIG,
  GOLDEN_PROMPT_CONFIG,
  AUDIO_CONFIG,
  VISUAL_CONFIG,
  THEME,
  DIRECTION_VECTORS,
  OPPOSITE_DIRECTIONS,
  MILESTONE_LENGTHS,
  getCurrentSpeed,
  gridToPixel,
} from '../config';
import type {
  Direction,
  GamePhase,
  PromptType,
  WinCondition,
  SnakeSegment,
  PromptCollectible,
  GameEventHandlers,
} from '../types';

interface GameState {
  phase: GamePhase;
  score: number;
  highScore: number;
  length: number;
  bestLength: number;
  elapsedTime: number;
  promptsCollected: number;
  speedTier: number;
  currentDirection: Direction;
  pendingDirection: Direction | null;
  isPaused: boolean;
  winCondition: WinCondition | null;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  lastMoveTime: number;
  lastGoldenSpawnTime: number;
}

export class MainScene extends Phaser.Scene {
  // Snake state
  private segments: SnakeSegment[] = [];
  private headSprite!: Phaser.GameObjects.Sprite;

  // Prompts
  private currentPrompt: PromptCollectible | null = null;
  private goldenPrompt: PromptCollectible | null = null;

  // Game state
  private gameState: GameState = {
    phase: 'ready',
    score: 0,
    highScore: 0,
    length: SNAKE_CONFIG.startingLength,
    bestLength: 0,
    elapsedTime: 0,
    promptsCollected: 0,
    speedTier: 0,
    currentDirection: SNAKE_CONFIG.startingDirection,
    pendingDirection: null,
    isPaused: false,
    winCondition: null,
    isMuted: false,
    musicVolume: AUDIO_CONFIG.defaultMusicVolume,
    sfxVolume: AUDIO_CONFIG.defaultSfxVolume,
    lastMoveTime: 0,
    lastGoldenSpawnTime: 0,
  };

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  // Touch input
  private swipeStartPos: { x: number; y: number } | null = null;

  // Event handlers
  private eventHandlers: GameEventHandlers = {};

  // Audio
  private backgroundMusic: Phaser.Sound.BaseSound | null = null;

  constructor() {
    super({ key: 'MainScene' });
  }

  init(data: { eventHandlers?: GameEventHandlers }): void {
    if (data.eventHandlers) {
      this.eventHandlers = data.eventHandlers;
    }
  }

  create(): void {
    // Set background
    this.cameras.main.setBackgroundColor(THEME.background);

    // Draw grid
    if (VISUAL_CONFIG.showGrid) {
      this.drawGrid();
    }

    // Initialize snake
    this.initializeSnake();

    // Spawn initial prompt
    this.spawnPrompt('standard');

    // Setup input
    this.setupInput();

    // Launch UI scene
    this.scene.launch('UIScene');

    // Start game
    this.startGame();
  }

  private drawGrid(): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, parseInt(THEME.grid.replace('#', ''), 16), VISUAL_CONFIG.gridOpacity);

    // Vertical lines
    for (let x = 0; x <= GRID_CONFIG.cols; x++) {
      graphics.lineBetween(
        x * GRID_CONFIG.cellSize,
        0,
        x * GRID_CONFIG.cellSize,
        CANVAS_HEIGHT
      );
    }

    // Horizontal lines
    for (let y = 0; y <= GRID_CONFIG.rows; y++) {
      graphics.lineBetween(
        0,
        y * GRID_CONFIG.cellSize,
        CANVAS_WIDTH,
        y * GRID_CONFIG.cellSize
      );
    }
  }

  private initializeSnake(): void {
    this.segments = [];

    // Create initial segments starting from head position
    const startX = SNAKE_CONFIG.startingPosition.x;
    const startY = SNAKE_CONFIG.startingPosition.y;

    for (let i = 0; i < SNAKE_CONFIG.startingLength; i++) {
      const gridX = startX - i; // Snake starts moving right, so body is to the left
      const gridY = startY;
      const role = i === 0 ? 'head' : i === SNAKE_CONFIG.startingLength - 1 ? 'tail' : 'body';

      const segment: SnakeSegment = {
        gridX,
        gridY,
        role,
      };

      if (role === 'head') {
        // Create Hodl head sprite using actual honeybadger sprite
        this.headSprite = this.add.sprite(
          gridToPixel(gridX),
          gridToPixel(gridY),
          'hodl_idle'
        );
        this.headSprite.setDepth(10);
        // Scale to fit grid cell
        this.headSprite.setScale(GRID_CONFIG.cellSize / 128 * 0.9);
        segment.sprite = this.headSprite;
      } else {
        // Create body/tail segment using generated textures
        const textureKey = role === 'tail' ? 'tail_segment' : 'body_segment';
        const bodySprite = this.add.sprite(
          gridToPixel(gridX),
          gridToPixel(gridY),
          textureKey
        );
        bodySprite.setDepth(role === 'tail' ? 5 : 8);
        segment.sprite = bodySprite;
      }

      this.segments.push(segment);
    }

    // Update head rotation based on direction
    this.updateHeadRotation();
  }

  private updateHeadRotation(): void {
    // Hodl sprite faces right by default
    // Adjust flip and rotation based on direction
    switch (this.gameState.currentDirection) {
      case 'RIGHT':
        this.headSprite.setFlipX(false);
        this.headSprite.setRotation(0);
        break;
      case 'LEFT':
        this.headSprite.setFlipX(true);
        this.headSprite.setRotation(0);
        break;
      case 'UP':
        this.headSprite.setFlipX(false);
        this.headSprite.setRotation(-Math.PI / 2);
        break;
      case 'DOWN':
        this.headSprite.setFlipX(false);
        this.headSprite.setRotation(Math.PI / 2);
        break;
    }
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };

      // Pause on ESC or P
      this.input.keyboard.on('keydown-ESC', () => this.handlePauseToggle());
      this.input.keyboard.on('keydown-P', () => this.handlePauseToggle());
    }

    // Touch/swipe controls
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.swipeStartPos = { x: pointer.x, y: pointer.y };
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.swipeStartPos) return;

      const dx = pointer.x - this.swipeStartPos.x;
      const dy = pointer.y - this.swipeStartPos.y;
      const minSwipe = 30;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > minSwipe) {
        this.queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
      } else if (Math.abs(dy) > minSwipe) {
        this.queueDirection(dy > 0 ? 'DOWN' : 'UP');
      }

      this.swipeStartPos = null;
    });

    // Listen for D-pad input from UIScene
    this.events.on('dpadInput', (data: { direction: string }) => {
      this.queueDirection(data.direction as Direction);
    });
  }

  private handlePauseToggle(): void {
    if (this.gameState.phase === 'playing') {
      this.pauseGame();
    } else if (this.gameState.phase === 'paused') {
      this.resumeGame();
    }
  }

  private queueDirection(direction: Direction): void {
    // Prevent 180-degree turns
    if (OPPOSITE_DIRECTIONS[this.gameState.currentDirection] === direction) {
      return;
    }

    // Queue the direction change
    this.gameState.pendingDirection = direction;
  }

  private startGame(): void {
    this.gameState.phase = 'playing';
    this.gameState.lastMoveTime = this.time.now;
    this.gameState.lastGoldenSpawnTime = this.time.now;
    this.emitPhaseChange('playing');

    // Start background music
    if (!this.gameState.isMuted) {
      this.startBackgroundMusic();
    }
  }

  private startBackgroundMusic(): void {
    try {
      if (!this.backgroundMusic) {
        this.backgroundMusic = this.sound.add(AUDIO_CONFIG.sounds.backgroundMusic, {
          loop: true,
          volume: this.gameState.musicVolume,
        });
      }
      this.backgroundMusic.play();
    } catch (e) {
      // Audio not ready
    }
  }

  update(time: number, delta: number): void {
    if (this.gameState.phase !== 'playing') {
      return;
    }

    // Update elapsed time
    this.gameState.elapsedTime += delta;

    // Handle input
    this.handleInput();

    // Check if it's time to move
    const currentSpeed = getCurrentSpeed(this.gameState.promptsCollected);
    if (time - this.gameState.lastMoveTime >= currentSpeed) {
      this.moveSnake();
      this.gameState.lastMoveTime = time;
    }

    // Check golden prompt timing
    this.updateGoldenPrompt(time);

    // Check win conditions
    this.checkWinConditions();

    // Emit time update to UI
    this.events.emit('timeUpdated', { elapsedTime: this.gameState.elapsedTime });
  }

  private handleInput(): void {
    // Keyboard input
    if (this.cursors) {
      if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.wasd.W)) {
        this.queueDirection('UP');
      } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down) || Phaser.Input.Keyboard.JustDown(this.wasd.S)) {
        this.queueDirection('DOWN');
      } else if (Phaser.Input.Keyboard.JustDown(this.cursors.left) || Phaser.Input.Keyboard.JustDown(this.wasd.A)) {
        this.queueDirection('LEFT');
      } else if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.wasd.D)) {
        this.queueDirection('RIGHT');
      }
    }
  }

  private moveSnake(): void {
    // Apply pending direction
    if (this.gameState.pendingDirection) {
      // Double-check it's still valid
      if (OPPOSITE_DIRECTIONS[this.gameState.currentDirection] !== this.gameState.pendingDirection) {
        this.gameState.currentDirection = this.gameState.pendingDirection;
        this.updateHeadRotation();
      }
      this.gameState.pendingDirection = null;
    }

    // Calculate new head position
    const head = this.segments[0];
    const direction = DIRECTION_VECTORS[this.gameState.currentDirection];
    const newHeadX = head.gridX + direction.x;
    const newHeadY = head.gridY + direction.y;

    // Check wall collision
    if (this.checkWallCollision(newHeadX, newHeadY)) {
      this.gameOver();
      return;
    }

    // Check self collision (before moving)
    if (this.checkSelfCollision(newHeadX, newHeadY)) {
      this.gameOver();
      return;
    }

    // Check prompt collection
    const collectedPrompt = this.checkPromptCollection(newHeadX, newHeadY);

    // Move segments (from tail to head)
    for (let i = this.segments.length - 1; i > 0; i--) {
      const segment = this.segments[i];
      const prevSegment = this.segments[i - 1];

      // Animate movement
      if (segment.sprite) {
        this.tweens.add({
          targets: segment.sprite,
          x: gridToPixel(prevSegment.gridX),
          y: gridToPixel(prevSegment.gridY),
          duration: getCurrentSpeed(this.gameState.promptsCollected) * 0.85,
          ease: 'Linear',
        });
      }

      segment.gridX = prevSegment.gridX;
      segment.gridY = prevSegment.gridY;
    }

    // Move head
    head.gridX = newHeadX;
    head.gridY = newHeadY;

    // Animate head movement
    this.tweens.add({
      targets: this.headSprite,
      x: gridToPixel(newHeadX),
      y: gridToPixel(newHeadY),
      duration: getCurrentSpeed(this.gameState.promptsCollected) * 0.85,
      ease: 'Linear',
    });

    // Handle collected prompt
    if (collectedPrompt) {
      this.collectPrompt(collectedPrompt);
    }
  }

  private checkWallCollision(x: number, y: number): boolean {
    return x < 0 || x >= GRID_CONFIG.cols || y < 0 || y >= GRID_CONFIG.rows;
  }

  private checkSelfCollision(x: number, y: number): boolean {
    // Skip head (index 0) and check rest of body
    // Also skip the tail segment as it will move out of the way
    for (let i = 1; i < this.segments.length - 1; i++) {
      if (this.segments[i].gridX === x && this.segments[i].gridY === y) {
        return true;
      }
    }
    return false;
  }

  private checkPromptCollection(x: number, y: number): PromptCollectible | null {
    // Check standard prompt
    if (this.currentPrompt && this.currentPrompt.gridX === x && this.currentPrompt.gridY === y) {
      return this.currentPrompt;
    }

    // Check golden prompt
    if (this.goldenPrompt && this.goldenPrompt.gridX === x && this.goldenPrompt.gridY === y) {
      return this.goldenPrompt;
    }

    return null;
  }

  private collectPrompt(prompt: PromptCollectible): void {
    const isGolden = prompt.type === 'golden';
    const points = isGolden ? SCORE_CONFIG.goldenPromptPoints : SCORE_CONFIG.standardPromptPoints;

    // Update score
    this.gameState.score += points;
    this.gameState.promptsCollected++;

    // Grow snake
    this.growSnake();

    // Update length
    this.gameState.length = this.segments.length;

    // Create collection effect
    if (VISUAL_CONFIG.particles) {
      this.createCollectionEffect(prompt.gridX, prompt.gridY, isGolden);
    }

    // Play sound
    this.playSound(isGolden ? AUDIO_CONFIG.sounds.goldenCollect : AUDIO_CONFIG.sounds.promptCollect);

    // Remove the collected prompt sprite
    if (prompt.sprite) {
      prompt.sprite.destroy();
    }

    // Spawn new prompt if standard was collected
    if (prompt.type === 'standard') {
      this.currentPrompt = null;
      this.spawnPrompt('standard');
    } else {
      this.goldenPrompt = null;
    }

    // Check speed tier change
    this.checkSpeedTierChange();

    // Check milestone
    this.checkMilestone();

    // Emit events
    this.emitScoreUpdate(points, prompt.type);
    this.emitLengthUpdate(prompt.type);
    this.events.emit('promptCollected', {
      type: prompt.type,
      points,
      newLength: this.gameState.length,
    });
  }

  private growSnake(): void {
    // Get the current tail
    const currentTail = this.segments[this.segments.length - 1];

    // Convert current tail to body
    currentTail.role = 'body';
    if (currentTail.sprite) {
      (currentTail.sprite as Phaser.GameObjects.Sprite).setTexture('body_segment');
      (currentTail.sprite as Phaser.GameObjects.Sprite).setDepth(8);
    }

    // Add new tail at the same position (it will lag behind naturally)
    const newTail: SnakeSegment = {
      gridX: currentTail.gridX,
      gridY: currentTail.gridY,
      role: 'tail',
    };

    // Create new tail sprite
    const tailSprite = this.add.sprite(
      gridToPixel(newTail.gridX),
      gridToPixel(newTail.gridY),
      'tail_segment'
    );
    tailSprite.setDepth(5);
    newTail.sprite = tailSprite;

    this.segments.push(newTail);
  }

  private spawnPrompt(type: PromptType): void {
    const availablePositions = this.getAvailablePositions();
    if (availablePositions.length === 0) return;

    const pos = Phaser.Math.RND.pick(availablePositions);
    const x = gridToPixel(pos.x);
    const y = gridToPixel(pos.y);

    // Randomly select one of 6 code symbols: { }, < >, >_, #, 01, [ ]
    const symbolType = Phaser.Math.Between(0, 5);

    const prompt: PromptCollectible = {
      gridX: pos.x,
      gridY: pos.y,
      type,
      symbolType,
      spawnTime: this.time.now,
    };

    // Create a container for the prompt and its effects
    const container = this.add.container(x, y);
    container.setDepth(5);

    // Create orbiting particles using a rotating sub-container
    const particleKey = type === 'golden' ? 'particle_gold' : 'particle_orange';
    const numParticles = type === 'golden' ? 6 : 4;
    const orbitRadius = type === 'golden' ? 18 : 14;

    // Create orbit container that will rotate
    const orbitContainer = this.add.container(0, 0);
    container.add(orbitContainer);

    for (let i = 0; i < numParticles; i++) {
      const angle = (i / numParticles) * Math.PI * 2;
      const particle = this.add.sprite(
        Math.cos(angle) * orbitRadius,
        Math.sin(angle) * orbitRadius,
        particleKey
      );
      particle.setScale(type === 'golden' ? 0.4 : 0.3);
      particle.setAlpha(0.7);
      orbitContainer.add(particle);

      // Individual pulse effect
      this.tweens.add({
        targets: particle,
        alpha: { from: 0.4, to: 0.9 },
        scale: { from: type === 'golden' ? 0.3 : 0.2, to: type === 'golden' ? 0.5 : 0.4 },
        duration: 400 + i * 80,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Rotate the orbit container continuously
    this.tweens.add({
      targets: orbitContainer,
      angle: 360,
      duration: type === 'golden' ? 2000 : 3000,
      repeat: -1,
      ease: 'Linear',
    });

    // Create main sprite with random code symbol
    const spriteKey = `prompt_${type}_${symbolType}`;
    const sprite = this.add.sprite(0, 0, spriteKey);
    sprite.setScale(0.85);
    container.add(sprite);

    // Stunning animations
    if (type === 'golden') {
      // Pulsing scale with glow intensity
      this.tweens.add({
        targets: sprite,
        scale: { from: 0.8, to: 0.95 },
        duration: 350,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Gentle rotation wobble
      this.tweens.add({
        targets: sprite,
        angle: { from: -8, to: 8 },
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Container float effect
      this.tweens.add({
        targets: container,
        y: y - 3,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else {
      // Breathing pulse
      this.tweens.add({
        targets: sprite,
        scale: { from: 0.8, to: 0.9 },
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Subtle float
      this.tweens.add({
        targets: container,
        y: y - 2,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Spawn-in effect
    container.setScale(0);
    container.setAlpha(0);
    this.tweens.add({
      targets: container,
      scale: 1,
      alpha: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });

    prompt.sprite = container as unknown as Phaser.GameObjects.Sprite;

    if (type === 'standard') {
      this.currentPrompt = prompt;
    } else {
      this.goldenPrompt = prompt;
    }
  }

  private getAvailablePositions(): { x: number; y: number }[] {
    const occupied = new Set<string>();

    // Mark snake positions
    for (const segment of this.segments) {
      occupied.add(`${segment.gridX},${segment.gridY}`);
    }

    // Mark existing prompts
    if (this.currentPrompt) {
      occupied.add(`${this.currentPrompt.gridX},${this.currentPrompt.gridY}`);
    }
    if (this.goldenPrompt) {
      occupied.add(`${this.goldenPrompt.gridX},${this.goldenPrompt.gridY}`);
    }

    // Find available positions
    const available: { x: number; y: number }[] = [];
    for (let x = 0; x < GRID_CONFIG.cols; x++) {
      for (let y = 0; y < GRID_CONFIG.rows; y++) {
        if (!occupied.has(`${x},${y}`)) {
          available.push({ x, y });
        }
      }
    }

    return available;
  }

  private updateGoldenPrompt(time: number): void {
    // Check if golden prompt should expire
    if (this.goldenPrompt) {
      const age = time - this.goldenPrompt.spawnTime;
      if (age >= GOLDEN_PROMPT_CONFIG.lifetime) {
        // Remove expired golden prompt
        if (this.goldenPrompt.sprite) {
          this.goldenPrompt.sprite.destroy();
        }
        this.goldenPrompt = null;
      }
    }

    // Check if should spawn new golden prompt
    if (!this.goldenPrompt && time - this.gameState.lastGoldenSpawnTime >= GOLDEN_PROMPT_CONFIG.spawnInterval) {
      this.spawnPrompt('golden');
      this.gameState.lastGoldenSpawnTime = time;
    }
  }

  private checkSpeedTierChange(): void {
    const newTier = Math.min(
      Math.floor(this.gameState.promptsCollected / SPEED_CONFIG.promptsPerTier),
      SPEED_CONFIG.tiers.length - 1
    );

    if (newTier > this.gameState.speedTier) {
      const previousTier = this.gameState.speedTier;
      this.gameState.speedTier = newTier;

      // Play speed increase sound
      this.playSound(AUDIO_CONFIG.sounds.speedIncrease);

      // Visual flash effect
      this.cameras.main.flash(100, 247, 147, 26, true);

      // Emit event
      if (this.eventHandlers.onSpeedChanged) {
        this.eventHandlers.onSpeedChanged({
          speedTier: newTier,
          previousTier,
          moveInterval: SPEED_CONFIG.tiers[newTier],
        });
      }
    }
  }

  private checkMilestone(): void {
    if (MILESTONE_LENGTHS.includes(this.gameState.length)) {
      const message = this.gameState.length === 20 ? 'Maximum Smarts!' : 'Getting Smarter!';

      // Emit milestone event
      if (this.eventHandlers.onMilestoneReached) {
        this.eventHandlers.onMilestoneReached({
          length: this.gameState.length,
          message,
        });
      }

      // Emit to UI scene
      this.events.emit('milestoneReached', { length: this.gameState.length, message });
    }
  }

  private checkWinConditions(): void {
    // Length win (20 segments)
    if (this.gameState.length >= WIN_CONFIG.targetLength) {
      this.victory('length');
      return;
    }

    // Time win (3 minutes)
    if (this.gameState.elapsedTime >= WIN_CONFIG.targetTime) {
      this.victory('time');
      return;
    }
  }

  private victory(winCondition: WinCondition): void {
    this.gameState.phase = 'victory';
    this.gameState.winCondition = winCondition;

    // Stop music
    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
    }

    // Play victory sound
    this.playSound(AUDIO_CONFIG.sounds.victory);

    // Emit events
    this.emitPhaseChange('victory');
    this.emitGameEnded('victory', winCondition);
  }

  private gameOver(): void {
    this.gameState.phase = 'defeat';

    // Stop music
    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
    }

    // Play death sound
    this.playSound(AUDIO_CONFIG.sounds.death);

    // Screen shake
    if (VISUAL_CONFIG.screenShake) {
      this.cameras.main.shake(VISUAL_CONFIG.shakeDuration, VISUAL_CONFIG.shakeIntensity / 1000);
    }

    // Show death animation on head - use actual death sprite
    this.headSprite.setTexture('hodl_knockdown');
    this.headSprite.setRotation(0); // Reset rotation
    this.headSprite.setFlipX(false); // Reset flip
    this.headSprite.setTint(0xff6666); // Red tint

    // Flash red on body segments
    for (const segment of this.segments) {
      if (segment.role !== 'head' && segment.sprite) {
        (segment.sprite as Phaser.GameObjects.Sprite).setTint(0xff6666);
      }
    }

    // Emit events
    this.emitPhaseChange('defeat');
    this.emitGameEnded('defeat');
  }

  private createCollectionEffect(gridX: number, gridY: number, isGolden: boolean): void {
    const x = gridToPixel(gridX);
    const y = gridToPixel(gridY);
    const color = isGolden
      ? parseInt(THEME.golden.replace('#', ''), 16)
      : parseInt(THEME.primary.replace('#', ''), 16);

    for (let i = 0; i < VISUAL_CONFIG.maxParticles; i++) {
      const angle = (i / VISUAL_CONFIG.maxParticles) * Math.PI * 2;
      const particle = this.add.circle(x, y, isGolden ? 4 : 3, color);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 40,
        alpha: 0,
        scale: 0,
        duration: isGolden ? 400 : 300,
        onComplete: () => particle.destroy(),
      });
    }
  }

  private playSound(key: string): void {
    if (this.gameState.isMuted) return;

    try {
      this.sound.play(key, { volume: this.gameState.sfxVolume });
    } catch (e) {
      // Audio not loaded
    }
  }

  // Event emitters
  private emitPhaseChange(phase: GamePhase, previousPhase?: GamePhase): void {
    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase, previousPhase });
    }
  }

  private emitScoreUpdate(pointsAdded: number, promptType: PromptType): void {
    this.events.emit('scoreUpdated', { score: this.gameState.score });
    if (this.eventHandlers.onScoreUpdated) {
      this.eventHandlers.onScoreUpdated({
        score: this.gameState.score,
        pointsAdded,
        promptType,
      });
    }
  }

  private emitLengthUpdate(promptType: PromptType): void {
    this.events.emit('lengthUpdated', { length: this.gameState.length });
    if (this.eventHandlers.onLengthUpdated) {
      this.eventHandlers.onLengthUpdated({
        length: this.gameState.length,
        previousLength: this.gameState.length - 1,
        promptType,
      });
    }
  }

  private emitGameEnded(outcome: 'victory' | 'defeat', winCondition?: WinCondition): void {
    const isNewHighScore = this.gameState.score > this.gameState.highScore;
    const isNewBestLength = this.gameState.length > this.gameState.bestLength;

    if (this.eventHandlers.onGameEnded) {
      this.eventHandlers.onGameEnded({
        outcome,
        winCondition,
        finalScore: this.gameState.score,
        finalLength: this.gameState.length,
        timeSurvived: this.gameState.elapsedTime,
        promptsCollected: this.gameState.promptsCollected,
        isNewHighScore,
        isNewBestLength,
      });
    }
  }

  // Public methods
  public pauseGame(): void {
    if (this.gameState.phase === 'playing') {
      this.gameState.phase = 'paused';
      this.emitPhaseChange('paused', 'playing');
      if (this.eventHandlers.onShowPauseMenu) {
        this.eventHandlers.onShowPauseMenu();
      }
    }
  }

  public resumeGame(): void {
    if (this.gameState.phase === 'paused') {
      this.gameState.phase = 'playing';
      this.gameState.lastMoveTime = this.time.now;
      this.emitPhaseChange('playing', 'paused');
    }
  }

  public restartGame(): void {
    // Clear existing sprites
    for (const segment of this.segments) {
      if (segment.sprite) {
        segment.sprite.destroy();
      }
    }
    if (this.currentPrompt?.sprite) {
      this.currentPrompt.sprite.destroy();
    }
    if (this.goldenPrompt?.sprite) {
      this.goldenPrompt.sprite.destroy();
    }

    // Reset state
    this.gameState = {
      phase: 'ready',
      score: 0,
      highScore: this.gameState.highScore,
      length: SNAKE_CONFIG.startingLength,
      bestLength: this.gameState.bestLength,
      elapsedTime: 0,
      promptsCollected: 0,
      speedTier: 0,
      currentDirection: SNAKE_CONFIG.startingDirection,
      pendingDirection: null,
      isPaused: false,
      winCondition: null,
      isMuted: this.gameState.isMuted,
      musicVolume: this.gameState.musicVolume,
      sfxVolume: this.gameState.sfxVolume,
      lastMoveTime: 0,
      lastGoldenSpawnTime: 0,
    };

    this.segments = [];
    this.currentPrompt = null;
    this.goldenPrompt = null;

    // Reinitialize
    this.initializeSnake();
    this.spawnPrompt('standard');
    this.startGame();
  }

  public toggleMute(): void {
    this.gameState.isMuted = !this.gameState.isMuted;

    if (this.backgroundMusic) {
      if (this.gameState.isMuted) {
        this.backgroundMusic.pause();
      } else {
        this.backgroundMusic.resume();
      }
    }
  }

  public getCurrentPhase(): GamePhase {
    return this.gameState.phase;
  }

  public setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }
}
