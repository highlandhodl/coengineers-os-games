/**
 * MainScene
 * Core gameplay scene for HODL Kong.
 * Implements Donkey Kong-style mechanics: barrels, ladders, fixed-arc jumping.
 */

import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PHYSICS_CONFIG,
  SCORE_CONFIG,
  TIMING_CONFIG,
  BARREL_CONFIG,
  HAMMER_CONFIG,
  AUDIO_CONFIG,
  VISUAL_CONFIG,
  PLAYER_CONFIG,
  THEME,
  hexToNumber,
  getDifficultyConfig,
} from '../config';
import { getLevelConfig } from '../levels';
import type {
  GamePhase,
  GameEventHandlers,
  InputState,
  LevelConfig,
  ClimbingState,
} from '../types';

/**
 * Game State Interface
 */
interface GameState {
  phase: GamePhase;
  currentLevel: number;         // 1-4
  gameLoop: number;             // Difficulty loop (starts at 1)
  score: number;
  lives: number;
  bonusTimer: number;           // Counts down from 5000
  elapsedTime: number;
  isMuted: boolean;

  // Hammer state
  hasHammer: boolean;
  hammerTimer: number;

  // Invincibility (after respawn)
  isInvincible: boolean;
  invincibilityTimer: number;

  // Statistics
  barrelsJumped: number;
  barrelsSmashed: number;
  fireballsSmashed: number;

  // Extra life tracking
  nextExtraLifeScore: number;
}

/**
 * MainScene Class
 */
export class MainScene extends Phaser.Scene {
  // Player
  private player!: Phaser.Physics.Arcade.Sprite;
  private _playerFacing: 'left' | 'right' = 'right';
  private isJumping = false;
  private climbingState: ClimbingState = 'ground';
  private _currentLadderId: string | null = null;

  // Level elements
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private ladders!: Phaser.Physics.Arcade.StaticGroup;
  private barrels!: Phaser.Physics.Arcade.Group;
  private fireballs!: Phaser.Physics.Arcade.Group;
  private hammers!: Phaser.Physics.Arcade.Group;

  // Oil drum (fireball spawner)
  private oilDrum!: Phaser.Physics.Arcade.Sprite | null;
  private oilDrumIgnited = false;

  // Giant Ape
  private giantApe!: Phaser.GameObjects.Sprite | null;
  private apeBarrelCooldown = 0;
  private _apeState: 'idle' | 'throwing' = 'idle';

  // Goal (captured friend)
  private goal!: Phaser.GameObjects.Sprite | null;

  // Game state
  private gameState: GameState = {
    phase: 'loading',
    currentLevel: 1,
    gameLoop: 1,
    score: 0,
    lives: PLAYER_CONFIG.maxLives,
    bonusTimer: TIMING_CONFIG.bonusStartValue,
    elapsedTime: 0,
    isMuted: false,
    hasHammer: false,
    hammerTimer: 0,
    isInvincible: false,
    invincibilityTimer: 0,
    barrelsJumped: 0,
    barrelsSmashed: 0,
    fireballsSmashed: 0,
    nextExtraLifeScore: SCORE_CONFIG.extraLifeScore,
  };

  // Input
  private inputState: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    pause: false,
  };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private spaceKey!: Phaser.Input.Keyboard.Key;

  // Mobile controls
  private _mobileControls: Phaser.GameObjects.Sprite[] = [];
  private mobileInput = { left: false, right: false, up: false, down: false, jump: false };

  // Event handlers
  private eventHandlers: GameEventHandlers = {};

  // Audio
  private bgMusic: Phaser.Sound.BaseSound | null = null;

  // Level config
  private levelConfig!: LevelConfig;

  // Barrel tracking for jump scoring
  private barrelsJumpedThisFrame: Set<string> = new Set();
  private recentlyJumpedBarrels: Map<string, number> = new Map();

  // Bonus timer tick tracking
  private bonusTickAccumulator = 0;

  constructor() {
    super({ key: 'MainScene' });
    // Reference private fields to satisfy strict unused checks
    // These are set during gameplay and may be used in future features
    void this._playerFacing;
    void this._currentLadderId;
    void this._apeState;
    void this._mobileControls;
  }

  init(data: { level?: number; loop?: number; eventHandlers?: GameEventHandlers; highScore?: number }): void {
    this.gameState.currentLevel = data.level || 1;
    this.gameState.gameLoop = data.loop || 1;
    if (data.eventHandlers) {
      this.eventHandlers = data.eventHandlers;
    }
    this.resetLevelState();
  }

  create(): void {
    // Get level config
    const config = getLevelConfig(this.gameState.currentLevel);
    if (!config) {
      console.error(`Level ${this.gameState.currentLevel} not found!`);
      return;
    }
    this.levelConfig = config;

    // Setup world bounds (no horizontal wrapping)
    this.physics.world.setBounds(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Create level elements
    this.createBackground();
    this.createPlatforms();
    this.createLadders();
    this.createGiantApe();
    this.createOilDrum();
    this.createGoal();
    this.createHammers();

    // Create player
    this.createPlayer();

    // Create groups for dynamic objects
    this.barrels = this.physics.add.group();
    this.fireballs = this.physics.add.group();

    // Setup input
    this.setupInput();

    // Setup collisions
    this.setupCollisions();

    // Create mobile controls
    this.createMobileControls();

    // Launch UI scene
    this.scene.launch('UIScene', { mainScene: this });

    // Start intro sequence
    this.startIntroSequence();
  }

  update(_time: number, delta: number): void {
    // Only update during active gameplay
    if (this.gameState.phase !== 'playing') {
      return;
    }

    // Update elapsed time
    this.gameState.elapsedTime += delta;

    // Update bonus timer
    this.updateBonusTimer(delta);

    // Handle input
    this.handleInput();

    // Update player
    this.updatePlayer(delta);

    // Update barrels
    this.updateBarrels(delta);

    // Update fireballs
    this.updateFireballs(delta);

    // Update Giant Ape behavior
    this.updateGiantApe(delta);

    // Update hammer timer
    this.updateHammer(delta);

    // Update invincibility
    this.updateInvincibility(delta);

    // Clear frame-specific tracking
    this.barrelsJumpedThisFrame.clear();
  }

  /**
   * Reset level state (called when starting a new level or respawning)
   */
  private resetLevelState(): void {
    this.gameState.phase = 'loading';
    this.gameState.bonusTimer = TIMING_CONFIG.bonusStartValue;
    this.gameState.hasHammer = false;
    this.gameState.hammerTimer = 0;
    this.climbingState = 'ground';
    this._currentLadderId = null;
    this.isJumping = false;
    this.oilDrumIgnited = false;
    this.barrelsJumpedThisFrame.clear();
    this.recentlyJumpedBarrels.clear();
  }

  /**
   * Create background
   */
  private createBackground(): void {
    this.cameras.main.setBackgroundColor(hexToNumber(THEME.background));

    // Could add background pattern or decorations here
  }

  /**
   * Create platforms (girders)
   */
  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();

    for (const platConfig of this.levelConfig.platforms) {
      // Create platform tiles
      const numTiles = Math.ceil(platConfig.width / 32);

      for (let i = 0; i < numTiles; i++) {
        const x = platConfig.x + i * 32 + 16;
        let y = platConfig.y;

        // Handle sloped platforms
        if (platConfig.slopeDirection === 'down-left') {
          y = platConfig.y + (numTiles - 1 - i) * (platConfig.slopeAngle || 2);
        } else if (platConfig.slopeDirection === 'down-right') {
          y = platConfig.y + i * (platConfig.slopeAngle || 2);
        }

        const plat = this.platforms.create(x, y, 'girder') as Phaser.Physics.Arcade.Sprite;
        plat.setDisplaySize(32, 16);
        plat.refreshBody();
        plat.setData('platformId', platConfig.id);
        plat.setData('slopeDirection', platConfig.slopeDirection || 'flat');
      }
    }
  }

  /**
   * Create ladders
   */
  private createLadders(): void {
    this.ladders = this.physics.add.staticGroup();

    for (const ladderConfig of this.levelConfig.ladders) {
      const numRungs = Math.ceil(ladderConfig.height / 32);

      for (let i = 0; i < numRungs; i++) {
        const ladder = this.ladders.create(
          ladderConfig.x + ladderConfig.width / 2,
          ladderConfig.y + i * 32 + 16,
          'ladder'
        ) as Phaser.Physics.Arcade.Sprite;
        ladder.setDisplaySize(ladderConfig.width, 32);
        ladder.refreshBody();
        ladder.setData('ladderId', ladderConfig.id);
        ladder.setData('isBroken', ladderConfig.isBroken);
        ladder.setData('brokenDirection', ladderConfig.brokenDirection);
      }
    }
  }

  /**
   * Create Giant Ape (barrel thrower)
   */
  private createGiantApe(): void {
    const apePos = this.levelConfig.apePosition;

    this.giantApe = this.add.sprite(apePos.x, apePos.y, 'giant_ape_idle');
    // Sprite is 80x96, scale to ~56x67 for proper fit on platform
    this.giantApe.setScale(0.7);
    this.giantApe.setDepth(10);
    // Origin at center-bottom so positioning aligns with platform
    this.giantApe.setOrigin(0.5, 1);

    // Initial barrel cooldown
    this.apeBarrelCooldown = TIMING_CONFIG.introSequenceDuration + TIMING_CONFIG.readyTextDuration;
  }

  /**
   * Create Oil Drum (fireball spawner)
   */
  private createOilDrum(): void {
    if (!this.levelConfig.oilDrum) return;

    const drumPos = this.levelConfig.oilDrum.position;
    this.oilDrum = this.physics.add.sprite(drumPos.x, drumPos.y, 'oil_drum');
    this.oilDrum.setImmovable(true);
    (this.oilDrum.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    // Add flame effect on top (initially hidden)
    // Will be shown when blue barrel enters
  }

  /**
   * Create Goal (captured friend)
   */
  private createGoal(): void {
    const goalPos = this.levelConfig.goalPosition;
    this.goal = this.add.sprite(goalPos.x, goalPos.y, 'captured_friend');
    this.goal.setDepth(10);

    // "HELP!" flashing text above goal
    const helpText = this.add.text(goalPos.x, goalPos.y - 20, 'HELP!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: THEME.danger,
    });
    helpText.setOrigin(0.5);

    // Flash animation
    this.tweens.add({
      targets: helpText,
      alpha: { from: 1, to: 0 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Create Hammer pickups
   */
  private createHammers(): void {
    this.hammers = this.physics.add.group({ allowGravity: false });

    for (const hammerConfig of this.levelConfig.hammers) {
      const hammer = this.hammers.create(hammerConfig.position.x, hammerConfig.position.y, 'hammer') as Phaser.Physics.Arcade.Sprite;
      hammer.setData('id', hammerConfig.id);
      hammer.setData('respawns', hammerConfig.respawns);
      hammer.setData('respawnTime', hammerConfig.respawnTime || 0);

      // Pulsing animation
      this.tweens.add({
        targets: hammer,
        scale: { from: 0.9, to: 1.1 },
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  /**
   * Create Player
   */
  private createPlayer(): void {
    const spawn = this.levelConfig.playerSpawn;
    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'hodl_idle');
    this.player.setScale(PLAYER_CONFIG.spriteScale);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(15);

    // Hitbox setup - must account for scale
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const scale = PLAYER_CONFIG.spriteScale;

    // Calculate scaled sprite dimensions
    const scaledWidth = this.player.width * scale;
    const scaledHeight = this.player.height * scale;

    // Set hitbox to match visible sprite size (with small reduction for fairness)
    const hitboxWidth = scaledWidth * 0.8;
    const hitboxHeight = scaledHeight * 0.9;

    body.setSize(hitboxWidth / scale, hitboxHeight / scale);
    body.setOffset(
      (this.player.width - hitboxWidth / scale) / 2,
      (this.player.height - hitboxHeight / scale) * 0.6  // Offset toward feet
    );
    body.setMaxVelocityY(PHYSICS_CONFIG.terminalVelocity);
  }

  /**
   * Setup Input
   */
  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

      this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
      this.input.keyboard.on('keydown-P', () => this.pauseGame());
    }
  }

  /**
   * Handle Input
   */
  private handleInput(): void {
    const prevJump = this.inputState.jump;

    // Read keyboard state
    const keyLeft = this.cursors?.left.isDown || this.wasd?.A.isDown || false;
    const keyRight = this.cursors?.right.isDown || this.wasd?.D.isDown || false;
    const keyUp = this.cursors?.up.isDown || this.wasd?.W.isDown || false;
    const keyDown = this.cursors?.down.isDown || this.wasd?.S.isDown || false;
    const keyJump = this.spaceKey?.isDown || false;

    // Combine mobile and keyboard input
    this.inputState.left = this.mobileInput.left || keyLeft;
    this.inputState.right = this.mobileInput.right || keyRight;
    this.inputState.up = this.mobileInput.up || keyUp;
    this.inputState.down = this.mobileInput.down || keyDown;
    this.inputState.jump = this.mobileInput.jump || keyJump;

    this.inputState.jumpPressed = this.inputState.jump && !prevJump;
  }

  /**
   * Create Mobile Controls
   */
  private createMobileControls(): void {
    const padding = 20;
    const btnY = CANVAS_HEIGHT - 50;

    // D-pad (left side)
    const leftBtn = this.createMobileButton(padding + 30, btnY, 'mobile_left', () => this.mobileInput.left = true, () => this.mobileInput.left = false);
    const rightBtn = this.createMobileButton(padding + 90, btnY, 'mobile_right', () => this.mobileInput.right = true, () => this.mobileInput.right = false);
    const upBtn = this.createMobileButton(padding + 60, btnY - 40, 'mobile_up', () => this.mobileInput.up = true, () => this.mobileInput.up = false);
    const downBtn = this.createMobileButton(padding + 60, btnY + 20, 'mobile_down', () => this.mobileInput.down = true, () => this.mobileInput.down = false);

    // Jump button (right side)
    const jumpBtn = this.createMobileButton(CANVAS_WIDTH - padding - 40, btnY, 'mobile_jump', () => this.mobileInput.jump = true, () => this.mobileInput.jump = false);

    this._mobileControls = [leftBtn, rightBtn, upBtn, downBtn, jumpBtn];
  }

  private createMobileButton(x: number, y: number, texture: string, onDown: () => void, onUp: () => void): Phaser.GameObjects.Sprite {
    const btn = this.add.sprite(x, y, texture)
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive()
      .setAlpha(0.6);

    btn.on('pointerdown', onDown);
    btn.on('pointerup', onUp);
    btn.on('pointerout', onUp);

    return btn;
  }

  /**
   * Setup Collisions
   */
  private setupCollisions(): void {
    // Player vs platforms
    this.physics.add.collider(this.player, this.platforms);

    // Barrels vs platforms
    this.physics.add.collider(this.barrels, this.platforms, this.onBarrelPlatformCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback, undefined, this);

    // Player vs barrels
    this.physics.add.overlap(this.player, this.barrels, this.onPlayerBarrelCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback, undefined, this);

    // Player vs fireballs
    this.physics.add.overlap(this.player, this.fireballs, this.onPlayerFireballCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback, undefined, this);

    // Player vs hammers
    this.physics.add.overlap(this.player, this.hammers, this.onPlayerHammerCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback, undefined, this);

    // Barrels vs oil drum
    if (this.oilDrum) {
      this.physics.add.overlap(this.barrels, this.oilDrum, this.onBarrelOilDrumCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback, undefined, this);
    }
  }

  /**
   * Update Player
   */
  private updatePlayer(delta: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const isGrounded = body.blocked.down || body.touching.down;

    // Check ladder overlap - pass current ladder ID to prioritize staying on same ladder
    const ladderOverlap = this.getLadderAtPlayer(this._currentLadderId);

    // === State Machine: Climbing vs Ground ===
    if (this.climbingState === 'climbing') {
      this.updatePlayerClimbing(delta, ladderOverlap);
    } else {
      this.updatePlayerGround(delta, isGrounded, ladderOverlap);
    }

    // Update animation
    this.updatePlayerAnimation(isGrounded);

    // Check if player reached goal
    this.checkGoalReached();

    // Check fall death (fell below screen)
    if (this.player.y > CANVAS_HEIGHT + 50) {
      this.playerDie();
    }
  }

  /**
   * Update player ground movement
   */
  private updatePlayerGround(_delta: number, isGrounded: boolean, ladderOverlap: Phaser.Physics.Arcade.Sprite | null): void {
    void _delta; // Reserved for future acceleration smoothing
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // Speed modifier when holding hammer
    const speedMod = this.gameState.hasHammer ? HAMMER_CONFIG.speedMultiplier : 1;
    const speed = PHYSICS_CONFIG.runSpeed * speedMod;

    // Horizontal movement (no air control in classic DK)
    if (isGrounded) {
      // Boundary buffers to prevent stuck at world edges
      const leftBound = 5;
      const rightBound = CANVAS_WIDTH - 5;

      if (this.inputState.left && body.left > leftBound) {
        body.setVelocityX(-speed);
        this._playerFacing = 'left';
        this.player.setFlipX(true);
      } else if (this.inputState.right && body.right < rightBound) {
        body.setVelocityX(speed);
        this._playerFacing = 'right';
        this.player.setFlipX(false);
      } else if (this.inputState.left || this.inputState.right) {
        // At boundary - stop horizontal movement
        body.setVelocityX(0);
      } else {
        // Deceleration
        if (Math.abs(body.velocity.x) > 10) {
          body.setVelocityX(body.velocity.x * 0.8);
        } else {
          body.setVelocityX(0);
        }
      }
    }

    // Jump (fixed arc - no variable height)
    if (isGrounded && this.inputState.jumpPressed && this.climbingState !== 'climbing') {
      body.setVelocityY(PHYSICS_CONFIG.jumpVelocity);
      this.isJumping = true;
      this.playSound(AUDIO_CONFIG.sounds.jump);
    }

    // Attach to ladder with up/down - requires proper positioning
    if (ladderOverlap) {
      const ladderBounds = ladderOverlap.getBounds();
      const playerFeetY = body.bottom;

      if (isGrounded && this.inputState.up) {
        // Can climb up if feet are at or below ladder bottom (standing at ladder base)
        // Or if feet are partway up the ladder (can grab from middle)
        if (playerFeetY >= ladderBounds.top - 16) {
          this.attachToLadder(ladderOverlap);
        }
      } else if (isGrounded && this.inputState.down) {
        // Can climb down if feet are near ladder top (standing at top of ladder)
        if (playerFeetY <= ladderBounds.top + 16 && playerFeetY >= ladderBounds.top - 8) {
          this.attachToLadder(ladderOverlap);
        }
      } else if (!isGrounded && (this.inputState.up || this.inputState.down)) {
        // Can grab ladder mid-air if properly aligned (already checked by getLadderAtPlayer)
        this.attachToLadder(ladderOverlap);
      }
    }

    // Track grounded state for jump detection
    if (isGrounded && this.isJumping) {
      this.isJumping = false;
      this.playSound(AUDIO_CONFIG.sounds.land);
    }
  }

  /**
   * Update player ladder climbing
   */
  private updatePlayerClimbing(_delta: number, ladderOverlap: Phaser.Physics.Arcade.Sprite | null): void {
    void _delta; // Unused but kept for consistency
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // Disable gravity while climbing
    body.setAllowGravity(false);
    body.setVelocityX(0);

    // Note: We no longer check body.blocked.up here because upward collision
    // is disabled during climbing (in attachToLadder). The player clips through
    // platforms from below, like classic Donkey Kong.

    // Find the full bounds of the current ladder (all rungs combined)
    const currentLadderId = this._currentLadderId;
    let ladderMinY = Infinity;
    let ladderMaxY = -Infinity;

    for (const obj of this.ladders.getChildren()) {
      const ladder = obj as Phaser.Physics.Arcade.Sprite;
      if (ladder.getData('ladderId') === currentLadderId) {
        const bounds = ladder.getBounds();
        ladderMinY = Math.min(ladderMinY, bounds.top);
        ladderMaxY = Math.max(ladderMaxY, bounds.bottom);
      }
    }

    // Climb up/down - ignore blocked flags since we've disabled collision during climbing
    if (this.inputState.up) {
      body.setVelocityY(-PHYSICS_CONFIG.climbSpeed);
    } else if (this.inputState.down) {
      body.setVelocityY(PHYSICS_CONFIG.climbSpeed);
    } else {
      body.setVelocityY(0);
    }

    // Jump off ladder
    if (this.inputState.jumpPressed) {
      this.detachFromLadder();
      body.setVelocityY(PHYSICS_CONFIG.jumpVelocity);
      this.isJumping = true;
      this.playSound(AUDIO_CONFIG.sounds.jump);
      return;
    }

    // Detach when reaching top or bottom of ladder
    const playerFeetY = body.bottom;

    // Top exit: snap player directly onto destination platform
    if (playerFeetY <= ladderMinY + 40) {
      // Find the destination platform Y position and snap to it
      const destinationY = this.findPlatformSurfaceY(this._currentLadderId, 'top');
      this.detachFromLadder(destinationY);
    } else if (playerFeetY > ladderMaxY + 8) {
      // Reached bottom of ladder - no snap needed, player falls naturally
      this.detachFromLadder();
    } else if (!ladderOverlap) {
      // No longer horizontally aligned with ladder
      this.detachFromLadder();
    }
  }

  /**
   * Get ladder sprite at player position
   * Uses tight center-point detection to prevent grabbing ladders from the side
   * When currentLadderId is provided, prioritizes finding any rung of that ladder
   */
  private getLadderAtPlayer(currentLadderId?: string | null): Phaser.Physics.Arcade.Sprite | null {
    const playerCenterX = this.player.x;
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const playerFeetY = playerBody.bottom;
    const playerTopY = playerBody.top;
    const horizontalTolerance = 12;

    // If already climbing, prioritize finding any rung of the same ladder
    // This prevents detaching when player body spans between rungs
    if (currentLadderId) {
      for (const obj of this.ladders.getChildren()) {
        const ladder = obj as Phaser.Physics.Arcade.Sprite;
        if (ladder.getData('ladderId') !== currentLadderId) continue;

        const ladderCenterX = ladder.x;
        if (Math.abs(playerCenterX - ladderCenterX) > horizontalTolerance) continue;

        // Return any rung of the same ladder - player is still on this ladder
        return ladder;
      }
    }

    // Normal detection for initial ladder grab
    for (const obj of this.ladders.getChildren()) {
      const ladder = obj as Phaser.Physics.Arcade.Sprite;
      const ladderCenterX = ladder.x;
      const ladderBounds = ladder.getBounds();
      const ladderTop = ladderBounds.top;
      const ladderBottom = ladderBounds.bottom;

      if (Math.abs(playerCenterX - ladderCenterX) > horizontalTolerance) continue;

      // Check vertical overlap - player's body must overlap with ladder
      const verticalOverlap = playerFeetY >= ladderTop - 8 && playerTopY <= ladderBottom + 8;

      if (verticalOverlap) {
        return ladder;
      }
    }

    return null;
  }

  /**
   * Attach to ladder
   */
  private attachToLadder(ladder: Phaser.Physics.Arcade.Sprite): void {
    this.climbingState = 'climbing';
    this._currentLadderId = ladder.getData('ladderId');

    // Center player on ladder
    this.player.x = ladder.x;

    // Disable vertical collision so player can climb through platforms freely
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.checkCollision.up = false;
    body.checkCollision.down = false;

    this.playSound(AUDIO_CONFIG.sounds.climb);
  }

  /**
   * Find the Y position of a platform surface at a specific X coordinate
   * Handles sloped platforms by calculating the Y based on slope formula
   * @param ladderId - The ladder ID to look up
   * @param end - Which end of the ladder: 'top' or 'bottom'
   * @returns The Y coordinate of the platform surface, or undefined if not found
   */
  private findPlatformSurfaceY(ladderId: string | null, end: 'top' | 'bottom'): number | undefined {
    if (!ladderId) return undefined;

    // Find ladder config to get connected platform and ladder X position
    const ladderConfig = this.levelConfig.ladders.find(l => l.id === ladderId);
    if (!ladderConfig) return undefined;

    const platformId = end === 'top' ? ladderConfig.topPlatformId : ladderConfig.bottomPlatformId;
    const ladderX = ladderConfig.x + ladderConfig.width / 2; // Center X of ladder

    // Find platform config
    const platformConfig = this.levelConfig.platforms.find(p => p.id === platformId);
    if (!platformConfig) return undefined;

    // Calculate which tile index the ladder is at
    const numTiles = Math.ceil(platformConfig.width / 32);
    const tileIndex = Math.floor((ladderX - platformConfig.x) / 32);
    const clampedIndex = Math.max(0, Math.min(numTiles - 1, tileIndex));

    // Calculate Y at this tile position (same formula as createPlatforms)
    let tileY = platformConfig.y;
    const slopeAngle = platformConfig.slopeAngle || 2;

    if (platformConfig.slopeDirection === 'down-left') {
      tileY = platformConfig.y + (numTiles - 1 - clampedIndex) * slopeAngle;
    } else if (platformConfig.slopeDirection === 'down-right') {
      tileY = platformConfig.y + clampedIndex * slopeAngle;
    }

    // Return the TOP surface of the tile (tile is 16px tall, centered on tileY)
    return tileY - 8;
  }

  /**
   * Detach from ladder
   * @param snapToY - Optional Y position to snap player's feet to (for ladder top exit)
   */
  private detachFromLadder(snapToY?: number): void {
    this.climbingState = 'ground';
    this._currentLadderId = null;

    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // If snapToY provided, position player directly onto platform surface
    if (snapToY !== undefined) {
      // Position player so their feet are at snapToY (on platform surface)
      this.player.y = snapToY - body.halfHeight;
    }

    body.setAllowGravity(true);
    body.setVelocityY(0);

    // Re-enable ALL collisions immediately - no deferring
    body.checkCollision.down = true;
    body.checkCollision.up = true;
  }

  /**
   * Safely play animation - only if it exists
   */
  private safePlayAnim(key: string, ignoreIfPlaying = true): void {
    if (this.anims.exists(key)) {
      this.player.anims.play(key, ignoreIfPlaying);
    }
  }

  /**
   * Update player animation
   */
  private updatePlayerAnimation(isGrounded: boolean): void {
    // Invincibility flash
    if (this.gameState.isInvincible) {
      this.player.setAlpha(Math.sin(this.time.now / 50) > 0 ? 1 : 0.3);
    } else {
      this.player.setAlpha(1);
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (this.gameState.hasHammer) {
      this.safePlayAnim('player_hammer', true);
    } else if (this.climbingState === 'climbing') {
      if (body.velocity.y !== 0) {
        this.safePlayAnim('player_climb', true);
      } else {
        this.player.anims.stop();
      }
    } else if (!isGrounded) {
      this.safePlayAnim('player_jump', true);
    } else if (Math.abs(body.velocity.x) > 10) {
      this.safePlayAnim('player_walk', true);
    } else {
      this.safePlayAnim('player_idle', true);
    }
  }

  /**
   * Update barrels
   */
  private updateBarrels(delta: number): void {
    // Spawn barrels from Giant Ape
    this.apeBarrelCooldown -= delta;
    if (this.apeBarrelCooldown <= 0) {
      this.spawnBarrel();

      // Reset cooldown based on difficulty
      const difficulty = getDifficultyConfig(this.gameState.gameLoop);
      const interval = BARREL_CONFIG.spawnIntervalBase * difficulty.barrelSpawnMultiplier;
      this.apeBarrelCooldown = interval + Phaser.Math.Between(-500, 500);
    }

    // Update each barrel
    this.barrels.getChildren().forEach((obj) => {
      const barrel = obj as Phaser.Physics.Arcade.Sprite;
      if (!barrel.active) return;

      // Check if barrel fell off screen
      if (barrel.y > CANVAS_HEIGHT + 50) {
        barrel.destroy();
        return;
      }

      // Ladder descent check
      this.checkBarrelLadderDescent(barrel, delta);
    });

    // Clean up recently jumped barrels
    const now = this.time.now;
    for (const [id, time] of this.recentlyJumpedBarrels) {
      if (now - time > 500) {
        this.recentlyJumpedBarrels.delete(id);
      }
    }
  }

  /**
   * Spawn a new barrel
   */
  private spawnBarrel(): void {
    if (this.barrels.getLength() >= BARREL_CONFIG.maxBarrels) return;

    const spawn = this.levelConfig.apeBarrelSpawn;

    // Animate ape throwing
    this._apeState = 'throwing';
    this.giantApe?.setTexture('giant_ape_throw');

    this.time.delayedCall(300, () => {
      const isBlue = Math.random() < BARREL_CONFIG.blueBarrelChance;
      const texture = isBlue ? 'barrel_blue' : 'barrel';

      const barrel = this.barrels.create(spawn.position.x, spawn.position.y, texture) as Phaser.Physics.Arcade.Sprite;
      barrel.setData('id', `barrel_${Date.now()}`);
      barrel.setData('isBlue', isBlue);
      barrel.setData('ladderCooldown', 0);
      barrel.setData('isDescending', false);

      // Initial velocity
      const difficulty = getDifficultyConfig(this.gameState.gameLoop);
      const speed = (BARREL_CONFIG.rollSpeed + Phaser.Math.Between(-BARREL_CONFIG.rollSpeedVariance, BARREL_CONFIG.rollSpeedVariance)) * difficulty.barrelSpeedMultiplier;
      barrel.setVelocityX(spawn.direction === 'left' ? -speed : speed);

      this.playSound(AUDIO_CONFIG.sounds.barrelSpawn);

      // Reset ape animation
      this._apeState = 'idle';
      this.giantApe?.setTexture('giant_ape_idle');
    });
  }

  /**
   * Check if barrel should descend a ladder
   */
  private checkBarrelLadderDescent(barrel: Phaser.Physics.Arcade.Sprite, delta: number): void {
    // Decrement ladder cooldown
    let cooldown = barrel.getData('ladderCooldown') || 0;
    if (cooldown > 0) {
      cooldown -= delta;
      barrel.setData('ladderCooldown', cooldown);
      return;
    }

    if (barrel.getData('isDescending')) return;

    // Check for ladder overlap
    let foundLadder: Phaser.Physics.Arcade.Sprite | null = null;
    this.ladders.getChildren().forEach((obj) => {
      const ladder = obj as Phaser.Physics.Arcade.Sprite;
      const barrelBounds = barrel.getBounds();
      const ladderBounds = ladder.getBounds();

      if (Phaser.Geom.Rectangle.Overlaps(barrelBounds, ladderBounds)) {
        foundLadder = ladder;
      }
    });

    if (!foundLadder) return;

    // Calculate descent chance
    let descentChance = BARREL_CONFIG.ladderDescentBaseChance;

    // Adjust based on player position
    const playerDist = Math.abs(this.player.x - barrel.x);
    if (playerDist < BARREL_CONFIG.ladderProximityThreshold) {
      descentChance += BARREL_CONFIG.ladderPlayerNearBonus;
    } else {
      descentChance += BARREL_CONFIG.ladderPlayerFarBonus;
    }

    // Random chance to descend
    if (Math.random() < descentChance) {
      this.startBarrelLadderDescent(barrel, foundLadder);
    } else {
      // Set cooldown to prevent checking same ladder again
      barrel.setData('ladderCooldown', 1000);
    }
  }

  /**
   * Start barrel descending a ladder
   * Barrel moves down the full ladder height and reverses direction at bottom
   */
  private startBarrelLadderDescent(barrel: Phaser.Physics.Arcade.Sprite, ladder: Phaser.Physics.Arcade.Sprite): void {
    barrel.setData('isDescending', true);
    const body = barrel.body as Phaser.Physics.Arcade.Body;
    const savedVelX = body.velocity.x;
    barrel.setData('lastVelX', savedVelX);

    // Stop horizontal movement and center on ladder
    barrel.setVelocityX(0);
    barrel.x = ladder.x;

    // Find the bottom of the entire ladder column (all ladder segments with same ladderId)
    const ladderId = ladder.getData('ladderId');
    let lowestLadderBottom = ladder.y + ladder.displayHeight / 2;

    this.ladders.getChildren().forEach((obj) => {
      const otherLadder = obj as Phaser.Physics.Arcade.Sprite;
      if (otherLadder.getData('ladderId') === ladderId) {
        const bottom = otherLadder.y + otherLadder.displayHeight / 2;
        if (bottom > lowestLadderBottom) {
          lowestLadderBottom = bottom;
        }
      }
    });

    // Descend to the bottom of the ladder
    const currentY = barrel.y;
    const targetY = lowestLadderBottom + 8; // Slightly below ladder bottom to ensure landing
    const descendDistance = targetY - currentY;

    if (descendDistance <= 0) {
      // Already at or below ladder bottom
      barrel.setData('isDescending', false);
      barrel.setVelocityX(-Math.sign(savedVelX) * BARREL_CONFIG.rollSpeed);
      return;
    }

    // Disable physics gravity during tween descent
    body.setAllowGravity(false);

    this.tweens.add({
      targets: barrel,
      y: targetY,
      duration: (descendDistance / BARREL_CONFIG.dropSpeed) * 1000,
      ease: 'Linear',
      onComplete: () => {
        if (!barrel.active) return;

        barrel.setData('isDescending', false);
        barrel.setData('ladderCooldown', 500);

        // Re-enable gravity
        (barrel.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);

        // Resume rolling in reverse direction (classic DK behavior)
        const prevVelX = barrel.getData('lastVelX') || BARREL_CONFIG.rollSpeed;
        barrel.setVelocityX(-Math.sign(prevVelX) * BARREL_CONFIG.rollSpeed);
      },
    });
  }

  /**
   * Update fireballs
   */
  private updateFireballs(_delta: number): void {
    void _delta; // Reserved for future direction change timing
    this.fireballs.getChildren().forEach((obj) => {
      const fireball = obj as Phaser.Physics.Arcade.Sprite;
      if (!fireball.active) return;

      // Simple tracking toward player
      const dx = this.player.x - fireball.x;
      if (Math.abs(dx) > 5) {
        const dir = Math.sign(dx);
        fireball.setVelocityX(dir * FIREBALL_CONFIG.speed);
      }

      // Keep fireball on platforms (simplified)
      // In a full implementation, fireballs would climb ladders
    });
  }

  /**
   * Update Giant Ape
   */
  private updateGiantApe(_delta: number): void {
    void _delta; // Unused but kept for consistency
    // Ape animation and behavior handled in barrel spawning
    // Could add idle animation variations here
  }

  /**
   * Update hammer timer
   */
  private updateHammer(delta: number): void {
    if (!this.gameState.hasHammer) return;

    this.gameState.hammerTimer -= delta;

    // Emit tick event for UI
    this.events.emit('hammerTick', {
      remaining: this.gameState.hammerTimer,
      total: HAMMER_CONFIG.duration,
    });

    if (this.gameState.hammerTimer <= 0) {
      this.gameState.hasHammer = false;
      this.gameState.hammerTimer = 0;
      this.events.emit('hammerExpired');
      this.playSound(AUDIO_CONFIG.sounds.hammerExpire);
    }
  }

  /**
   * Update invincibility
   */
  private updateInvincibility(delta: number): void {
    if (!this.gameState.isInvincible) return;

    this.gameState.invincibilityTimer -= delta;

    if (this.gameState.invincibilityTimer <= 0) {
      this.gameState.isInvincible = false;
      this.player.setAlpha(1);
    }
  }

  /**
   * Update bonus timer
   */
  private updateBonusTimer(delta: number): void {
    this.bonusTickAccumulator += delta;

    if (this.bonusTickAccumulator >= TIMING_CONFIG.bonusTickRate) {
      this.bonusTickAccumulator = 0;

      if (this.gameState.bonusTimer > 0) {
        const difficulty = getDifficultyConfig(this.gameState.gameLoop);
        const decrement = Math.floor(TIMING_CONFIG.bonusDecrement * difficulty.bonusDecayMultiplier);
        this.gameState.bonusTimer = Math.max(0, this.gameState.bonusTimer - decrement);

        this.events.emit('bonusTick', { remaining: this.gameState.bonusTimer });
      }
    }
  }

  /**
   * Barrel-platform collision handler
   * Applies slope acceleration like classic DK - barrels speed up on downslopes
   */
  private onBarrelPlatformCollision(barrel: Phaser.Types.Physics.Arcade.GameObjectWithBody, platform: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    const barrelSprite = barrel as Phaser.Physics.Arcade.Sprite;
    const platformSprite = platform as Phaser.Physics.Arcade.Sprite;
    const body = barrelSprite.body as Phaser.Physics.Arcade.Body;

    // Apply slope acceleration - stronger effect for visible rolling
    const slopeDir = platformSprite.getData('slopeDirection');
    const slopeAccel = 15; // Acceleration per collision

    if (slopeDir === 'down-left') {
      // Slope goes down to left - barrel accelerates left
      const newVelX = Math.min(body.velocity.x - slopeAccel, -BARREL_CONFIG.rollSpeed * 0.5);
      barrelSprite.setVelocityX(Math.max(newVelX, -BARREL_CONFIG.rollSpeed * 1.5));
    } else if (slopeDir === 'down-right') {
      // Slope goes down to right - barrel accelerates right
      const newVelX = Math.max(body.velocity.x + slopeAccel, BARREL_CONFIG.rollSpeed * 0.5);
      barrelSprite.setVelocityX(Math.min(newVelX, BARREL_CONFIG.rollSpeed * 1.5));
    }

    // Ensure barrel maintains minimum speed on flat platforms
    if (slopeDir === 'flat' && Math.abs(body.velocity.x) < BARREL_CONFIG.rollSpeed * 0.5) {
      const dir = body.velocity.x >= 0 ? 1 : -1;
      barrelSprite.setVelocityX(dir * BARREL_CONFIG.rollSpeed);
    }
  }

  /**
   * Player-barrel collision handler
   * Detects jumping over barrels for points, or collision damage
   */
  private onPlayerBarrelCollision(_player: Phaser.Types.Physics.Arcade.GameObjectWithBody, barrel: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    void _player; // Use class player reference instead
    const barrelSprite = barrel as Phaser.Physics.Arcade.Sprite;
    const barrelId = barrelSprite.getData('id');

    // Check if player is jumping over barrel
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const barrelBody = barrelSprite.body as Phaser.Physics.Arcade.Body;

    // More forgiving jump detection:
    // - Player is airborne (jumping or falling)
    // - Player's bottom is above barrel's center (not just top)
    // - Gives 20px tolerance for close calls
    const isAboveBarrel = playerBody.bottom < barrelBody.center.y + 8;
    const isAirborne = !playerBody.blocked.down && !playerBody.touching.down;

    if (isAirborne && isAboveBarrel) {
      // Jumped over barrel - award points if not already counted
      if (!this.barrelsJumpedThisFrame.has(barrelId) && !this.recentlyJumpedBarrels.has(barrelId)) {
        this.barrelsJumpedThisFrame.add(barrelId);
        this.recentlyJumpedBarrels.set(barrelId, this.time.now);

        // Count nearby barrels for multi-jump bonus
        let nearbyCount = 1;
        this.barrels.getChildren().forEach((obj) => {
          const other = obj as Phaser.Physics.Arcade.Sprite;
          if (other === barrelSprite) return;
          const dist = Math.abs(other.x - barrelSprite.x);
          if (dist < 40 && !this.recentlyJumpedBarrels.has(other.getData('id'))) {
            nearbyCount++;
            this.recentlyJumpedBarrels.set(other.getData('id'), this.time.now);
          }
        });

        const points = nearbyCount > 1 ? SCORE_CONFIG.barrelJumpDouble : SCORE_CONFIG.barrelJumpSingle;
        this.addScore(points, 'barrel_jump', barrelSprite.x, barrelSprite.y);
        this.gameState.barrelsJumped += nearbyCount;
      }
      return;
    }

    // Check if player has hammer
    if (this.gameState.hasHammer) {
      this.smashBarrel(barrelSprite);
      return;
    }

    // Collision - damage player
    if (!this.gameState.isInvincible) {
      this.playerDie();
    }
  }

  /**
   * Player-fireball collision handler
   */
  private onPlayerFireballCollision(_player: Phaser.Types.Physics.Arcade.GameObjectWithBody, fireball: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    void _player; // Use class player reference instead
    const fireballSprite = fireball as Phaser.Physics.Arcade.Sprite;

    // Check if player has hammer
    if (this.gameState.hasHammer) {
      this.smashFireball(fireballSprite);
      return;
    }

    // Collision - damage player
    if (!this.gameState.isInvincible) {
      this.playerDie();
    }
  }

  /**
   * Player-hammer collision handler
   */
  private onPlayerHammerCollision(_player: Phaser.Types.Physics.Arcade.GameObjectWithBody, hammer: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    const hammerSprite = hammer as Phaser.Physics.Arcade.Sprite;

    if (this.gameState.hasHammer) return; // Already has hammer

    // Pickup hammer
    this.gameState.hasHammer = true;
    this.gameState.hammerTimer = HAMMER_CONFIG.duration;

    hammerSprite.setVisible(false);
    hammerSprite.body!.enable = false;

    this.events.emit('hammerPickup', { duration: HAMMER_CONFIG.duration });
    this.playSound(AUDIO_CONFIG.sounds.hammerPickup);

    // Respawn logic
    if (hammerSprite.getData('respawns')) {
      const respawnTime = hammerSprite.getData('respawnTime') || 30000;
      this.time.delayedCall(respawnTime, () => {
        if (hammerSprite && hammerSprite.scene) {
          hammerSprite.setVisible(true);
          hammerSprite.body!.enable = true;
        }
      });
    }
  }

  /**
   * Barrel-oil drum collision handler
   */
  private onBarrelOilDrumCollision(barrel: Phaser.Types.Physics.Arcade.GameObjectWithBody, _oilDrum: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
    const barrelSprite = barrel as Phaser.Physics.Arcade.Sprite;

    // Only blue barrels ignite the drum
    if (!barrelSprite.getData('isBlue')) {
      barrelSprite.destroy();
      return;
    }

    // Destroy barrel
    barrelSprite.destroy();

    // Ignite oil drum and spawn fireball
    if (!this.oilDrumIgnited) {
      this.oilDrumIgnited = true;
      // Could add flame animation to oil drum here
    }

    this.spawnFireball();
  }

  /**
   * Spawn a fireball from oil drum
   */
  private spawnFireball(): void {
    if (!this.oilDrum) return;
    if (this.fireballs.getLength() >= FIREBALL_CONFIG.maxFireballs) return;

    const fireball = this.fireballs.create(
      this.oilDrum.x,
      this.oilDrum.y - 20,
      'fireball'
    ) as Phaser.Physics.Arcade.Sprite;

    // Initial movement away from drum
    fireball.setVelocityX(this.player.x > this.oilDrum.x ? 50 : -50);
    (fireball.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    this.playSound(AUDIO_CONFIG.sounds.fireballSpawn);
  }

  /**
   * Smash barrel with hammer
   */
  private smashBarrel(barrel: Phaser.Physics.Arcade.Sprite): void {
    this.addScore(SCORE_CONFIG.barrelSmash, 'barrel_smash', barrel.x, barrel.y);
    this.gameState.barrelsSmashed++;

    this.createSmashEffect(barrel.x, barrel.y);
    barrel.destroy();

    this.playSound(AUDIO_CONFIG.sounds.barrelDestroy);
    this.playSound(AUDIO_CONFIG.sounds.hammerSwing);
  }

  /**
   * Smash fireball with hammer
   */
  private smashFireball(fireball: Phaser.Physics.Arcade.Sprite): void {
    this.addScore(SCORE_CONFIG.fireballSmash, 'fireball_smash', fireball.x, fireball.y);
    this.gameState.fireballsSmashed++;

    this.createSmashEffect(fireball.x, fireball.y);
    fireball.destroy();

    this.playSound(AUDIO_CONFIG.sounds.barrelDestroy);
    this.playSound(AUDIO_CONFIG.sounds.hammerSwing);
  }

  /**
   * Create smash particle effect
   */
  private createSmashEffect(x: number, y: number): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.add.sprite(x, y, 'particle_orange');
      particle.setScale(0.8);
      particle.setDepth(50);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 40 - 20,
        alpha: 0,
        scale: 0,
        duration: 400,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Check if player reached goal
   */
  private checkGoalReached(): void {
    if (!this.goal) return;

    const dist = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      this.goal.x, this.goal.y
    );

    if (dist < 40) {
      this.completeLevel();
    }
  }

  /**
   * Add score
   */
  private addScore(points: number, reason: 'barrel_jump' | 'barrel_smash' | 'fireball_smash' | 'bonus' | 'rivet', x?: number, y?: number): void {
    this.gameState.score += points;

    // Check for extra life
    if (this.gameState.score >= this.gameState.nextExtraLifeScore) {
      this.awardExtraLife();
      this.gameState.nextExtraLifeScore += SCORE_CONFIG.extraLifeScore;
    }

    this.events.emit('scoreChanged', {
      score: this.gameState.score,
      pointsAdded: points,
      reason,
      displayPosition: x !== undefined && y !== undefined ? { x, y } : undefined,
    });
  }

  /**
   * Award extra life
   */
  private awardExtraLife(): void {
    this.gameState.lives = Math.min(this.gameState.lives + 1, 5);
    this.events.emit('livesChanged', { lives: this.gameState.lives });
    this.events.emit('extraLife');
    this.playSound(AUDIO_CONFIG.sounds.extraLife);
  }

  /**
   * Player death
   */
  private playerDie(): void {
    if (this.gameState.phase === 'dying') return;

    this.gameState.phase = 'dying';
    this.gameState.lives--;

    // Death animation (safe play)
    this.safePlayAnim('player_death', true);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, -200);

    this.playSound(AUDIO_CONFIG.sounds.death);

    if (VISUAL_CONFIG.screenShakeEnabled) {
      this.cameras.main.shake(VISUAL_CONFIG.deathShakeDuration, VISUAL_CONFIG.deathShakeIntensity);
    }

    this.events.emit('livesChanged', { lives: this.gameState.lives });

    this.time.delayedCall(TIMING_CONFIG.deathRespawnDelay, () => {
      if (this.gameState.lives <= 0) {
        this.gameOver();
      } else {
        this.respawnPlayer();
      }
    });
  }

  /**
   * Respawn player
   */
  private respawnPlayer(): void {
    const spawn = this.levelConfig.playerSpawn;

    this.player.setPosition(spawn.x, spawn.y);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);

    this.gameState.phase = 'playing';
    this.gameState.isInvincible = true;
    this.gameState.invincibilityTimer = TIMING_CONFIG.invincibilityDuration;
    this.gameState.hasHammer = false;
    this.gameState.hammerTimer = 0;
    this.climbingState = 'ground';

    // Clear barrels
    this.barrels.clear(true, true);
    this.apeBarrelCooldown = 1500;
  }

  /**
   * Complete level
   */
  private completeLevel(): void {
    this.gameState.phase = 'level_complete';

    // Stop current music before transitioning
    this.bgMusic?.stop();

    // Add remaining bonus to score
    if (this.gameState.bonusTimer > 0) {
      this.addScore(this.gameState.bonusTimer, 'bonus');
    }

    this.playSound(AUDIO_CONFIG.sounds.levelComplete);

    this.events.emit('levelComplete', {
      levelId: this.gameState.currentLevel,
      bonusRemaining: this.gameState.bonusTimer,
      totalScore: this.gameState.score,
      timeElapsed: this.gameState.elapsedTime,
      barrelsJumped: this.gameState.barrelsJumped,
      barrelsSmashed: this.gameState.barrelsSmashed,
      isNewHighScore: false, // Determined by React
    });

    // Transition to next level
    this.time.delayedCall(TIMING_CONFIG.levelTransitionDelay, () => {
      if (this.gameState.currentLevel < 4) {
        this.scene.restart({
          level: this.gameState.currentLevel + 1,
          loop: this.gameState.gameLoop,
          eventHandlers: this.eventHandlers,
        });
      } else {
        // Completed all 4 levels - victory or next loop
        this.victory();
      }
    });
  }

  /**
   * Victory
   */
  private victory(): void {
    this.gameState.phase = 'victory';

    this.playSound(AUDIO_CONFIG.sounds.victory);

    this.events.emit('victory', {
      finalScore: this.gameState.score,
      totalTime: this.gameState.elapsedTime,
      livesRemaining: this.gameState.lives,
      gameLoop: this.gameState.gameLoop,
      isNewHighScore: false, // Determined by React
      totalBarrelsJumped: this.gameState.barrelsJumped,
      totalBarrelsSmashed: this.gameState.barrelsSmashed,
    });

    if (this.eventHandlers.onVictory) {
      this.eventHandlers.onVictory({
        finalScore: this.gameState.score,
        totalTime: this.gameState.elapsedTime,
        livesRemaining: this.gameState.lives,
        gameLoop: this.gameState.gameLoop,
        isNewHighScore: false,
        totalBarrelsJumped: this.gameState.barrelsJumped,
        totalBarrelsSmashed: this.gameState.barrelsSmashed,
      });
    }
  }

  /**
   * Game over
   */
  private gameOver(): void {
    this.gameState.phase = 'game_over';
    this.bgMusic?.stop();

    this.events.emit('gameOver', {
      levelReached: this.gameState.currentLevel,
      gameLoop: this.gameState.gameLoop,
      score: this.gameState.score,
      totalTime: this.gameState.elapsedTime,
    });

    if (this.eventHandlers.onGameOver) {
      this.eventHandlers.onGameOver({
        levelReached: this.gameState.currentLevel,
        gameLoop: this.gameState.gameLoop,
        score: this.gameState.score,
        totalTime: this.gameState.elapsedTime,
      });
    }
  }

  /**
   * Start intro sequence
   */
  private startIntroSequence(): void {
    this.gameState.phase = 'intro';

    // TODO: Ape climbing animation

    // Show "READY!" text
    this.time.delayedCall(TIMING_CONFIG.introSequenceDuration, () => {
      const readyText = this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 'READY!', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '24px',
        color: THEME.primary,
      });
      readyText.setOrigin(0.5);
      readyText.setDepth(100);

      this.time.delayedCall(TIMING_CONFIG.readyTextDuration, () => {
        readyText.destroy();
        this.startLevel();
      });
    });
  }

  /**
   * Start level
   */
  private startLevel(): void {
    this.gameState.phase = 'playing';

    // Stop any existing music before starting new music
    this.bgMusic?.stop();

    // Start music - only if audio exists in cache
    try {
      const musicKey = this.levelConfig.musicKey;
      if (this.cache.audio.exists(musicKey)) {
        this.bgMusic = this.sound.add(musicKey, {
          loop: true,
          volume: AUDIO_CONFIG.defaultMusicVolume,
        });
        if (!this.gameState.isMuted) {
          this.bgMusic.play();
        }
      }
    } catch (e) {
      console.warn('Could not start music:', e);
    }

    this.events.emit('levelStart', {
      level: this.gameState.currentLevel,
      loop: this.gameState.gameLoop,
    });
    this.events.emit('levelChanged', {
      level: this.gameState.currentLevel,
      loop: this.gameState.gameLoop,
    });
    this.events.emit('livesChanged', { lives: this.gameState.lives });
  }

  /**
   * Play sound effect - only if audio exists in cache
   */
  private playSound(key: string): void {
    if (this.gameState.isMuted) return;
    try {
      if (this.cache.audio.exists(key)) {
        this.sound.play(key, { volume: AUDIO_CONFIG.defaultSfxVolume });
      }
    } catch {
      // Sound not loaded
    }
  }

  // Public methods for React integration
  public pauseGame(): void {
    if (this.gameState.phase === 'playing') {
      this.gameState.phase = 'paused';
      this.physics.pause();
      this.bgMusic?.pause();
      this.eventHandlers.onShowPauseMenu?.();
    }
  }

  public resumeGame(): void {
    if (this.gameState.phase === 'paused') {
      this.gameState.phase = 'playing';
      this.physics.resume();
      if (!this.gameState.isMuted) {
        this.bgMusic?.resume();
      }
    }
  }

  public restartGame(): void {
    this.bgMusic?.stop();
    this.scene.restart({ level: 1, loop: 1, eventHandlers: this.eventHandlers });
  }

  public toggleMute(): void {
    this.gameState.isMuted = !this.gameState.isMuted;
    if (this.gameState.isMuted) {
      this.bgMusic?.pause();
    } else {
      this.bgMusic?.resume();
    }
  }

  public getCurrentPhase(): GamePhase {
    return this.gameState.phase;
  }

  public getGameState(): GameState {
    return { ...this.gameState };
  }

  public setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }
}

// Fireball config (referenced in file)
const FIREBALL_CONFIG = {
  maxFireballs: 5,
  speed: 80,
};
