/**
 * MainScene
 * Core gameplay scene for FUD Invaders - Hodl Battles FUD.
 * Uses character sprites and brand colors from style guide.
 */

import Phaser from 'phaser';
import {
  CANVAS_CONFIG,
  PLAYER_CONFIG,
  ALIEN_CONFIG,
  FORMATION_CONFIG,
  PROJECTILE_CONFIG,
  POWERUP_CONFIG,
  LEVEL_CONFIGS,
  AUDIO_CONFIG,
  VISUAL_CONFIG,
  THEME,
  PLAYER_SPRITES,
  ALIEN_SPRITES,
  POWERUP_SPRITES,
} from '../config';
import type {
  GamePhase,
  GameEventHandlers,
  AlienType,
  PowerUpType,
} from '../types';

interface AlienData {
  type: AlienType;
  gridRow: number;
  gridCol: number;
  points: number;
  jitterOffset: number;
  textureIdle: string;
  textureIdle2: string;
}

const ALIEN_TEXTURE_MAP: Record<AlienType, { idle: string; idle2: string }> = {
  fear: { idle: 'fud_fear_idle', idle2: 'fud_fear_idle2' },
  uncertainty: { idle: 'fud_uncertainty_idle', idle2: 'fud_uncertainty_idle2' },
  doubt: { idle: 'fud_doubt_idle', idle2: 'fud_doubt_idle2' },
};

interface ActivePowerUp {
  type: PowerUpType;
  startTime: number;
  duration: number;
}

interface GameState {
  phase: GamePhase;
  currentLevel: number;
  score: number;
  highScore: number;
  lives: number;
  gameTime: number;
  levelStartTime: number;
  aliensDestroyedThisLevel: number;
  totalAliensDestroyed: number;
  shotsFired: number;
  shotsHit: number;
  lastAlienShootTime: number;
  isMuted: boolean;
  musicVolume: number;
  sfxVolume: number;
  winner: 'player' | 'fud' | null;
}

interface FormationState {
  direction: 1 | -1;
  currentSpeed: number;
  totalAliens: number;
  aliveCount: number;
}

interface InputState {
  leftPressed: boolean;
  rightPressed: boolean;
  shootPressed: boolean;
  pausePressed: boolean;
  inputMode: 'keyboard' | 'touch';
  lastInputTime: number;
}

export class MainScene extends Phaser.Scene {
  // Game objects
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerProjectiles!: Phaser.Physics.Arcade.Group;
  private alienProjectiles!: Phaser.Physics.Arcade.Group;
  private aliens!: Phaser.Physics.Arcade.Group;
  private powerUps!: Phaser.Physics.Arcade.Group;
  private stars: Phaser.GameObjects.Arc[] = [];

  // Game state
  private gameState: GameState = {
    phase: 'ready',
    currentLevel: 1,
    score: 0,
    highScore: 0,
    lives: PLAYER_CONFIG.initialLives,
    gameTime: 0,
    levelStartTime: 0,
    aliensDestroyedThisLevel: 0,
    totalAliensDestroyed: 0,
    shotsFired: 0,
    shotsHit: 0,
    lastAlienShootTime: 0,
    isMuted: false,
    musicVolume: AUDIO_CONFIG.defaultMusicVolume,
    sfxVolume: AUDIO_CONFIG.defaultSfxVolume,
    winner: null,
  };

  // Formation state
  private formationState: FormationState = {
    direction: 1,
    currentSpeed: FORMATION_CONFIG.baseSpeed,
    totalAliens: 0,
    aliveCount: 0,
  };

  // Input state
  private inputState: InputState = {
    leftPressed: false,
    rightPressed: false,
    shootPressed: false,
    pausePressed: false,
    inputMode: 'keyboard',
    lastInputTime: 0,
  };

  // Player state
  private lastShotTime = 0;
  private isInvincible = false;
  private invincibilityEndTime = 0;
  private activePowerUp: ActivePowerUp | null = null;
  private shieldSprite: Phaser.GameObjects.Arc | null = null;

  // Keyboard controls
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { A: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private spaceKey!: Phaser.Input.Keyboard.Key;

  // Mobile controls
  private mobileControls: Phaser.GameObjects.Sprite[] = [];
  private mobileInput = { left: false, right: false, shoot: false };

  // Event handlers (passed from React)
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

    // Create star background
    if (VISUAL_CONFIG.starBackground) {
      this.createStarBackground();
    }

    // Create physics groups
    this.playerProjectiles = this.physics.add.group({
      defaultKey: 'projectile_player',
      maxSize: 10,
    });
    this.alienProjectiles = this.physics.add.group({
      defaultKey: 'projectile_alien',
      maxSize: 30,
    });
    this.aliens = this.physics.add.group();
    this.powerUps = this.physics.add.group();

    // Create player
    this.createPlayer();

    // Create alien formation
    this.createAlienFormation();

    // Setup input
    this.setupInput();

    // Setup collisions
    this.setupCollisions();

    // Start UI scene in parallel
    this.scene.launch('UIScene');

    // Start the game
    this.startGame();
  }

  private createStarBackground(): void {
    for (let i = 0; i < VISUAL_CONFIG.starCount; i++) {
      const x = Phaser.Math.Between(0, CANVAS_CONFIG.width);
      const y = Phaser.Math.Between(0, CANVAS_CONFIG.height);
      const size = Phaser.Math.FloatBetween(0.5, 2);
      const alpha = Phaser.Math.FloatBetween(0.3, 0.8);

      const star = this.add.arc(x, y, size, 0, 360, false, 0xffffff, alpha);
      this.stars.push(star);
    }
  }

  private createPlayer(): void {
    const x = CANVAS_CONFIG.width / 2;
    const y = CANVAS_CONFIG.height - PLAYER_CONFIG.yOffset;

    this.player = this.physics.add.sprite(x, y, PLAYER_SPRITES.idle);
    this.player.setScale(0.4); // Scale down the sprite to fit game
    this.player.setCollideWorldBounds(true);
    this.player.setImmovable(false);
    // Adjust hitbox for scaled sprite
    const scaledWidth = this.player.displayWidth * 0.8;
    const scaledHeight = this.player.displayHeight * 0.8;
    this.player.body?.setSize(scaledWidth / 0.4, scaledHeight / 0.4);
    this.player.body?.setOffset(
      (this.player.width - scaledWidth / 0.4) / 2,
      (this.player.height - scaledHeight / 0.4) / 2
    );
  }

  private createAlienFormation(): void {
    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];
    const { rows, cols, rowDistribution } = levelConfig;

    // Clear existing aliens
    this.aliens.clear(true, true);

    // Calculate formation start position to center it
    const formationWidth = (cols - 1) * ALIEN_CONFIG.spacingX + ALIEN_CONFIG.width;
    const startX = (CANVAS_CONFIG.width - formationWidth) / 2 + ALIEN_CONFIG.width / 2;

    let alienCount = 0;

    for (let row = 0; row < rows; row++) {
      // Determine alien type based on row distribution
      let alienType: AlienType;
      const [fearRows, uncertaintyRows] = rowDistribution;

      if (row < fearRows) {
        alienType = 'fear';
      } else if (row < fearRows + uncertaintyRows) {
        alienType = 'uncertainty';
      } else {
        alienType = 'doubt';
      }

      const typeConfig = ALIEN_CONFIG.types[alienType];

      for (let col = 0; col < cols; col++) {
        const x = startX + col * ALIEN_CONFIG.spacingX;
        const y = ALIEN_CONFIG.startY + row * ALIEN_CONFIG.spacingY;

        // Use type-specific procedural texture (no tint needed - colors are built in)
        const textures = ALIEN_TEXTURE_MAP[alienType];
        const alien = this.aliens.create(x, y, textures.idle) as Phaser.Physics.Arcade.Sprite;
        alien.setScale(0.85); // Procedural sprites are 48px, scale up slightly for visibility
        alien.setData<AlienData>('alienData', {
          type: alienType,
          gridRow: row,
          gridCol: col,
          points: typeConfig.points,
          jitterOffset: 0,
          textureIdle: textures.idle,
          textureIdle2: textures.idle2,
        });

        alienCount++;
      }
    }

    // Update formation state
    this.formationState.totalAliens = alienCount;
    this.formationState.aliveCount = alienCount;
    this.formationState.direction = 1;
    this.formationState.currentSpeed = FORMATION_CONFIG.baseSpeed * levelConfig.speedMultiplier;
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

      // Pause on ESC or P
      this.input.keyboard.on('keydown-ESC', () => {
        if (this.gameState.phase === 'playing') {
          this.pauseGame();
        } else if (this.gameState.phase === 'paused') {
          this.resumeGame();
        }
      });
      this.input.keyboard.on('keydown-P', () => {
        if (this.gameState.phase === 'playing') {
          this.pauseGame();
        } else if (this.gameState.phase === 'paused') {
          this.resumeGame();
        }
      });
    }

    // Create mobile controls for all devices (works with touch and mouse)
    this.createMobileControls();
  }

  private createMobileControls(): void {
    const padding = 20;
    const bottomY = CANVAS_CONFIG.height - 50;

    // Left button
    const leftBtn = this.add.sprite(padding + 35, bottomY, 'mobile_btn_left');
    leftBtn.setAlpha(0.7);
    leftBtn.setScrollFactor(0);
    leftBtn.setDepth(100);
    leftBtn.setInteractive();
    leftBtn.on('pointerdown', () => {
      this.mobileInput.left = true;
      leftBtn.setAlpha(0.9);
    });
    leftBtn.on('pointerup', () => {
      this.mobileInput.left = false;
      leftBtn.setAlpha(0.7);
    });
    leftBtn.on('pointerout', () => {
      this.mobileInput.left = false;
      leftBtn.setAlpha(0.7);
    });
    this.mobileControls.push(leftBtn);

    // Right button
    const rightBtn = this.add.sprite(padding + 105, bottomY, 'mobile_btn_right');
    rightBtn.setAlpha(0.7);
    rightBtn.setScrollFactor(0);
    rightBtn.setDepth(100);
    rightBtn.setInteractive();
    rightBtn.on('pointerdown', () => {
      this.mobileInput.right = true;
      rightBtn.setAlpha(0.9);
    });
    rightBtn.on('pointerup', () => {
      this.mobileInput.right = false;
      rightBtn.setAlpha(0.7);
    });
    rightBtn.on('pointerout', () => {
      this.mobileInput.right = false;
      rightBtn.setAlpha(0.7);
    });
    this.mobileControls.push(rightBtn);

    // Fire button (right side)
    const fireBtn = this.add.sprite(CANVAS_CONFIG.width - padding - 40, bottomY, 'mobile_btn_fire');
    fireBtn.setAlpha(0.7);
    fireBtn.setScrollFactor(0);
    fireBtn.setDepth(100);
    fireBtn.setInteractive();
    fireBtn.on('pointerdown', () => {
      this.mobileInput.shoot = true;
      fireBtn.setAlpha(0.9);
    });
    fireBtn.on('pointerup', () => {
      this.mobileInput.shoot = false;
      fireBtn.setAlpha(0.7);
    });
    fireBtn.on('pointerout', () => {
      this.mobileInput.shoot = false;
      fireBtn.setAlpha(0.7);
    });
    this.mobileControls.push(fireBtn);
  }

  private setupCollisions(): void {
    // Player projectiles vs aliens
    this.physics.add.overlap(
      this.playerProjectiles,
      this.aliens,
      this.handlePlayerHitAlien as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Alien projectiles vs player
    this.physics.add.overlap(
      this.alienProjectiles,
      this.player,
      this.handleAlienHitPlayer as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player projectiles vs alien projectiles
    this.physics.add.overlap(
      this.playerProjectiles,
      this.alienProjectiles,
      this.handleProjectileCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs power-ups
    this.physics.add.overlap(
      this.player,
      this.powerUps,
      this.handlePowerUpCollected as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs aliens (collision)
    this.physics.add.overlap(
      this.player,
      this.aliens,
      this.handleAlienCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
  }

  private startGame(): void {
    this.gameState.phase = 'playing';
    this.gameState.levelStartTime = this.time.now;
    this.emitPhaseChange('playing');

    // Emit initial state
    this.emitLivesChange(this.gameState.lives, this.gameState.lives, 'game_start');
    this.emitLevelChange(this.gameState.currentLevel);

    // Start background music
    if (!this.gameState.isMuted) {
      this.startBackgroundMusic();
    }
  }

  private startBackgroundMusic(): void {
    try {
      const music = this.sound.get(AUDIO_CONFIG.sounds.backgroundMusic);
      if (music) {
        this.backgroundMusic = music;
        this.backgroundMusic.play();
      } else {
        this.backgroundMusic = this.sound.add(AUDIO_CONFIG.sounds.backgroundMusic, {
          loop: true,
          volume: this.gameState.musicVolume,
        });
        this.backgroundMusic.play();
      }
    } catch (e) {
      // Audio not ready
    }
  }

  update(time: number, delta: number): void {
    if (this.gameState.phase !== 'playing') {
      return;
    }

    this.gameState.gameTime += delta;

    // Update input
    this.updateInput();

    // Update player
    this.updatePlayer(delta);

    // Update formation
    this.updateFormation(delta);

    // Update alien shooting
    this.updateAlienShooting(time);

    // Update projectiles
    this.updateProjectiles();

    // Update power-ups
    this.updatePowerUps();

    // Check invincibility expiration
    this.checkInvincibilityExpiration(time);

    // Check power-up expiration
    this.checkPowerUpExpiration(time);

    // Check wave clear
    this.checkWaveClear();
  }

  private updateInput(): void {
    if (this.cursors && this.wasd) {
      // Read keyboard state fresh each frame
      const keyLeft = this.cursors.left.isDown || this.wasd.A.isDown;
      const keyRight = this.cursors.right.isDown || this.wasd.D.isDown;
      const keyShoot = this.spaceKey.isDown;

      // Combine mobile (persistent until pointerup) and keyboard (instantaneous)
      this.inputState.leftPressed = this.mobileInput.left || keyLeft;
      this.inputState.rightPressed = this.mobileInput.right || keyRight;
      this.inputState.shootPressed = this.mobileInput.shoot || keyShoot;

      // Track input mode
      if (keyLeft || keyRight || keyShoot) {
        this.inputState.inputMode = 'keyboard';
      } else if (this.mobileInput.left || this.mobileInput.right || this.mobileInput.shoot) {
        this.inputState.inputMode = 'touch';
      }
    }
  }

  private updatePlayer(delta: number): void {
    const speed = PLAYER_CONFIG.speed * (delta / 16.67);

    // Movement
    if (this.inputState.leftPressed) {
      this.player.x -= speed;
    }
    if (this.inputState.rightPressed) {
      this.player.x += speed;
    }

    // Clamp to bounds
    const halfWidth = PLAYER_CONFIG.width / 2;
    this.player.x = Phaser.Math.Clamp(
      this.player.x,
      halfWidth,
      CANVAS_CONFIG.width - halfWidth
    );

    // Handle shooting
    if (this.inputState.shootPressed) {
      this.tryShoot();
    }

    // Update invincibility flashing
    if (this.isInvincible) {
      const flashRate = 100;
      this.player.setAlpha(Math.sin(this.time.now / flashRate) > 0 ? 1 : 0.3);
    }

    // Update shield visual
    if (this.shieldSprite) {
      this.shieldSprite.x = this.player.x;
      this.shieldSprite.y = this.player.y;
    }
  }

  private tryShoot(): void {
    const now = this.time.now;
    const fireRate = this.activePowerUp?.type === 'rapid_fire'
      ? PLAYER_CONFIG.rapidFireRate
      : PLAYER_CONFIG.fireRate;
    const fireInterval = 1000 / fireRate;

    if (now - this.lastShotTime < fireInterval) {
      return;
    }

    this.lastShotTime = now;
    this.gameState.shotsFired++;

    // Show attack animation
    this.player.setTexture(PLAYER_SPRITES.attack);
    this.time.delayedCall(150, () => {
      if (!this.isInvincible) {
        this.player.setTexture(PLAYER_SPRITES.idle);
      }
    });

    // Create projectile(s)
    if (this.activePowerUp?.type === 'spread_shot') {
      // Spread shot: 3 projectiles
      const angles = [-15, 0, 15];
      angles.forEach(angle => {
        this.createPlayerProjectile(angle);
      });
    } else {
      this.createPlayerProjectile(0);
    }

    this.playSound(AUDIO_CONFIG.sounds.shoot);
  }

  private createPlayerProjectile(angleOffset: number): void {
    const projectile = this.playerProjectiles.get(
      this.player.x,
      this.player.y - PLAYER_CONFIG.height / 2,
      'projectile_player'
    ) as Phaser.Physics.Arcade.Sprite;

    if (projectile) {
      projectile.setActive(true);
      projectile.setVisible(true);
      projectile.setPosition(this.player.x, this.player.y - PLAYER_CONFIG.height / 2);

      const radians = Phaser.Math.DegToRad(angleOffset - 90);
      const speed = Math.abs(PROJECTILE_CONFIG.playerSpeed) * 60;
      projectile.setVelocity(
        Math.cos(radians) * speed,
        Math.sin(radians) * speed
      );
    }
  }

  private updateFormation(delta: number): void {
    if (this.formationState.aliveCount === 0) return;

    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];

    // Calculate speed based on remaining aliens
    const ratio = this.formationState.aliveCount / this.formationState.totalAliens;
    let speedMultiplier = 1;
    if (ratio <= 0.25) {
      speedMultiplier = FORMATION_CONFIG.quarterRemainingSpeedMultiplier;
    } else if (ratio <= 0.5) {
      speedMultiplier = FORMATION_CONFIG.halfRemainingSpeedMultiplier;
    }

    const speed = FORMATION_CONFIG.baseSpeed * levelConfig.speedMultiplier * speedMultiplier * (delta / 16.67);

    // Find formation bounds
    let leftmost = CANVAS_CONFIG.width;
    let rightmost = 0;
    let bottommost = 0;

    this.aliens.getChildren().forEach(child => {
      const alien = child as Phaser.Physics.Arcade.Sprite;
      if (alien.active) {
        leftmost = Math.min(leftmost, alien.x - ALIEN_CONFIG.width / 2);
        rightmost = Math.max(rightmost, alien.x + ALIEN_CONFIG.width / 2);
        bottommost = Math.max(bottommost, alien.y + ALIEN_CONFIG.height / 2);
      }
    });

    // Check if formation needs to reverse
    let needsDrop = false;
    if (this.formationState.direction === 1 && rightmost >= CANVAS_CONFIG.width - FORMATION_CONFIG.edgeMargin) {
      this.formationState.direction = -1;
      needsDrop = true;
    } else if (this.formationState.direction === -1 && leftmost <= FORMATION_CONFIG.edgeMargin) {
      this.formationState.direction = 1;
      needsDrop = true;
    }

    // Move all aliens
    const animationFrame = Math.floor(this.time.now / 500) % 2;
    this.aliens.getChildren().forEach(child => {
      const alien = child as Phaser.Physics.Arcade.Sprite;
      if (alien.active) {
        alien.x += speed * this.formationState.direction;

        if (needsDrop) {
          alien.y += levelConfig.dropDistance;
        }

        // Get alien data for animation and behavior
        const alienData = alien.getData('alienData') as AlienData;

        // Animate between idle frames using type-specific textures
        const currentTexture = animationFrame === 0 ? alienData.textureIdle : alienData.textureIdle2;
        // Only animate if not in attack or death animation
        if (!alien.texture.key.includes('death') && !alien.texture.key.includes('attack')) {
          alien.setTexture(currentTexture);
        }

        // Apply jitter for uncertainty aliens
        if (alienData.type === 'uncertainty') {
          const jitterTime = this.time.now / ALIEN_CONFIG.erraticJitterInterval;
          alienData.jitterOffset = Math.sin(jitterTime + alienData.gridCol) * ALIEN_CONFIG.erraticJitterAmplitude;
          alien.x += alienData.jitterOffset * 0.1;
        }
      }
    });

    // Check if aliens reached player level (game over)
    if (bottommost >= this.player.y - PLAYER_CONFIG.height) {
      this.endGame('fud');
    }
  }

  private updateAlienShooting(time: number): void {
    if (this.formationState.aliveCount === 0) return;

    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];
    // Base shoot interval: 1.5 seconds on level 1, decreasing with aggression
    // aggressionRate 0.02 -> 1500ms, 0.10 -> 300ms
    const baseInterval = 1500;
    const shootInterval = baseInterval / (1 + levelConfig.aggressionRate * 20);

    if (time - this.gameState.lastAlienShootTime < shootInterval) {
      return;
    }

    // Random chance for each alien to shoot
    const aliveAliens = this.aliens.getChildren().filter(a => a.active);
    if (aliveAliens.length === 0) return;

    // Pick a random alien to shoot (prefer bottom row)
    const bottomAliens = this.getBottomRowAliens();
    if (bottomAliens.length > 0) {
      const shooter = Phaser.Math.RND.pick(bottomAliens) as Phaser.Physics.Arcade.Sprite;
      const shooterData = shooter.getData('alienData') as AlienData;

      // Show attack animation briefly (flash brighter/scale up slightly)
      shooter.setScale(1.0);
      shooter.setTint(0xffffff);
      this.time.delayedCall(150, () => {
        if (shooter.active) {
          shooter.setScale(0.85);
          shooter.clearTint();
          shooter.setTexture(shooterData.textureIdle);
        }
      });
      this.createAlienProjectile(shooter.x, shooter.y);
      this.gameState.lastAlienShootTime = time;
      this.playSound(AUDIO_CONFIG.sounds.alienShoot);
    }
  }

  private getBottomRowAliens(): Phaser.GameObjects.GameObject[] {
    // Group aliens by column and find the bottom one in each column
    const columns = new Map<number, Phaser.GameObjects.GameObject>();

    this.aliens.getChildren().forEach(child => {
      const alien = child as Phaser.Physics.Arcade.Sprite;
      if (alien.active) {
        const alienData = alien.getData('alienData') as AlienData;
        const existing = columns.get(alienData.gridCol);
        if (!existing || alien.y > (existing as Phaser.Physics.Arcade.Sprite).y) {
          columns.set(alienData.gridCol, alien);
        }
      }
    });

    return Array.from(columns.values());
  }

  private createAlienProjectile(x: number, y: number): void {
    const projectile = this.alienProjectiles.get(x, y, 'projectile_alien') as Phaser.Physics.Arcade.Sprite;

    if (projectile) {
      projectile.setActive(true);
      projectile.setVisible(true);
      projectile.setPosition(x, y + ALIEN_CONFIG.height / 2);
      projectile.setVelocityY(PROJECTILE_CONFIG.alienSpeed * 60);
    }
  }

  private updateProjectiles(): void {
    // Remove out-of-bounds player projectiles
    this.playerProjectiles.getChildren().forEach(child => {
      const projectile = child as Phaser.Physics.Arcade.Sprite;
      if (projectile.active && projectile.y < -20) {
        projectile.setActive(false);
        projectile.setVisible(false);
      }
    });

    // Remove out-of-bounds alien projectiles
    this.alienProjectiles.getChildren().forEach(child => {
      const projectile = child as Phaser.Physics.Arcade.Sprite;
      if (projectile.active && projectile.y > CANVAS_CONFIG.height + 20) {
        projectile.setActive(false);
        projectile.setVisible(false);
      }
    });
  }

  private updatePowerUps(): void {
    // Move power-ups down
    this.powerUps.getChildren().forEach(child => {
      const powerUp = child as Phaser.Physics.Arcade.Sprite;
      if (powerUp.active) {
        powerUp.y += POWERUP_CONFIG.fallSpeed;

        // Remove if off screen
        if (powerUp.y > CANVAS_CONFIG.height + 20) {
          powerUp.setActive(false);
          powerUp.setVisible(false);
        }
      }
    });
  }

  private handlePlayerHitAlien(
    projectileObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    alienObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ): void {
    const projectile = projectileObj as Phaser.Physics.Arcade.Sprite;
    const alien = alienObj as Phaser.Physics.Arcade.Sprite;

    if (!projectile.active || !alien.active) return;

    // Deactivate projectile
    projectile.setActive(false);
    projectile.setVisible(false);

    // Get alien data
    const alienData = alien.getData('alienData') as AlienData;

    // Update stats
    this.gameState.shotsHit++;
    this.gameState.aliensDestroyedThisLevel++;
    this.gameState.totalAliensDestroyed++;
    this.formationState.aliveCount--;

    // Award points
    this.gameState.score += alienData.points;

    // Emit events
    this.emitScoreUpdate(alienData.points, alienData.type);
    this.emitAlienDestroyed(alienData.type, alienData.points, alien.x, alien.y);

    // Create explosion effect
    if (VISUAL_CONFIG.particles) {
      this.createExplosion(alien.x, alien.y, alienData.type);
    }

    // Maybe spawn power-up
    if (Math.random() < POWERUP_CONFIG.dropChance) {
      this.spawnPowerUp(alien.x, alien.y);
    }

    // Play sound
    this.playSound(AUDIO_CONFIG.sounds.alienHit);

    // Deactivate alien immediately to prevent double-hit (fixes premature level completion bug)
    alien.setActive(false);

    // Play death animation sequence (alien is inactive but still visible)
    const deathFrames = ALIEN_SPRITES.death;
    alien.setTexture(deathFrames[0]);

    this.time.delayedCall(80, () => {
      if (alien.visible) alien.setTexture(deathFrames[1]);
    });
    this.time.delayedCall(160, () => {
      if (alien.visible) alien.setTexture(deathFrames[2]);
    });
    this.time.delayedCall(240, () => {
      alien.setVisible(false);
    });
  }

  private handleAlienHitPlayer(
    obj1: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    obj2: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ): void {
    // Identify which object is the projectile (not the player)
    const projectile = (obj1 === this.player ? obj2 : obj1) as Phaser.Physics.Arcade.Sprite;

    if (!projectile.active || this.isInvincible) return;
    if (this.activePowerUp?.type === 'shield') return;

    // Deactivate projectile only (NOT the player!)
    projectile.setActive(false);
    projectile.setVisible(false);

    this.playerHit('alien_hit');
  }

  private handleAlienCollision(
    obj1: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    obj2: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ): void {
    // Identify which object is the alien (not the player)
    const alien = (obj1 === this.player ? obj2 : obj1) as Phaser.Physics.Arcade.Sprite;

    if (!alien.active || this.isInvincible) return;
    if (this.activePowerUp?.type === 'shield') return;

    this.playerHit('alien_collision');
  }

  private handleProjectileCollision(
    playerProjObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    alienProjObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ): void {
    const playerProj = playerProjObj as Phaser.Physics.Arcade.Sprite;
    const alienProj = alienProjObj as Phaser.Physics.Arcade.Sprite;

    if (!playerProj.active || !alienProj.active) return;

    // Both projectiles are destroyed
    playerProj.setActive(false);
    playerProj.setVisible(false);
    alienProj.setActive(false);
    alienProj.setVisible(false);

    // Small explosion effect
    if (VISUAL_CONFIG.particles) {
      this.createSmallExplosion(playerProj.x, playerProj.y);
    }
  }

  private handlePowerUpCollected(
    _playerObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    powerUpObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ): void {
    const powerUp = powerUpObj as Phaser.Physics.Arcade.Sprite;

    if (!powerUp.active) return;

    const type = powerUp.getData('type') as PowerUpType;
    const duration = POWERUP_CONFIG.types[type].duration;

    // Deactivate old power-up if any
    if (this.activePowerUp) {
      this.expirePowerUp();
    }

    // Activate new power-up
    this.activePowerUp = {
      type,
      startTime: this.time.now,
      duration,
    };

    // Apply effect
    if (type === 'shield') {
      this.createShieldEffect();
    }

    // Deactivate power-up item
    powerUp.setActive(false);
    powerUp.setVisible(false);

    // Emit Phaser event for UIScene
    this.events.emit('powerUpActivated', { type, duration });
    // Emit React callback
    if (this.eventHandlers.onPowerUpCollected) {
      this.eventHandlers.onPowerUpCollected({ type, duration });
    }

    // Play sound
    this.playSound(AUDIO_CONFIG.sounds.powerUpCollect);
  }

  private playerHit(reason: 'alien_hit' | 'alien_collision'): void {
    // Guard against hits after game has ended
    if (this.gameState.phase !== 'playing') {
      return;
    }

    const previousLives = this.gameState.lives;
    this.gameState.lives--;

    // Emit lives change
    this.emitLivesChange(this.gameState.lives, previousLives, reason);

    // Show damage feedback with red tint flash
    this.player.setTint(0xff0000);
    this.time.delayedCall(200, () => {
      this.player.clearTint();
    });

    // Play sound and screen shake
    this.playSound(AUDIO_CONFIG.sounds.playerHit);
    if (VISUAL_CONFIG.screenShake) {
      this.cameras.main.shake(VISUAL_CONFIG.shakeDuration, VISUAL_CONFIG.shakeIntensity / 1000);
    }

    // Check game over
    if (this.gameState.lives <= 0) {
      this.endGame('fud');
      return;
    }

    // Start invincibility
    this.isInvincible = true;
    this.invincibilityEndTime = this.time.now + PLAYER_CONFIG.invincibilityDuration;
  }

  private checkInvincibilityExpiration(time: number): void {
    if (this.isInvincible && time >= this.invincibilityEndTime) {
      this.isInvincible = false;
      this.player.setAlpha(1);
    }
  }

  private checkPowerUpExpiration(time: number): void {
    if (!this.activePowerUp) return;

    const elapsed = time - this.activePowerUp.startTime;
    if (elapsed >= this.activePowerUp.duration) {
      this.expirePowerUp();
    }
  }

  private expirePowerUp(): void {
    if (!this.activePowerUp) return;

    const type = this.activePowerUp.type;

    // Remove shield effect
    if (type === 'shield' && this.shieldSprite) {
      this.shieldSprite.destroy();
      this.shieldSprite = null;
    }

    // Emit Phaser event for UIScene
    this.events.emit('powerUpExpired');
    // Emit React callback
    if (this.eventHandlers.onPowerUpExpired) {
      this.eventHandlers.onPowerUpExpired({ type });
    }

    // Play sound
    this.playSound(AUDIO_CONFIG.sounds.powerUpExpire);

    this.activePowerUp = null;
  }

  private spawnPowerUp(x: number, y: number): void {
    const types: PowerUpType[] = ['shield', 'rapid_fire', 'spread_shot'];
    const type = Phaser.Math.RND.pick(types);

    // Use create() instead of get() to ensure sprite is created
    const powerUp = this.powerUps.create(x, y, POWERUP_SPRITES.base) as Phaser.Physics.Arcade.Sprite;
    if (powerUp) {
      powerUp.setScale(0.4);
      powerUp.setData('type', type);
      powerUp.setTint(parseInt(POWERUP_CONFIG.types[type].color.replace('#', ''), 16));

      // Add pulsing scale animation (doesn't interfere with falling)
      this.tweens.add({
        targets: powerUp,
        scaleX: 0.45,
        scaleY: 0.45,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Add sparkle animation cycling
      const sparkleEvent = this.time.addEvent({
        delay: 300,
        callback: () => {
          if (powerUp.active) {
            const textures = [POWERUP_SPRITES.base, POWERUP_SPRITES.sparkle, POWERUP_SPRITES.glow];
            const currentKey = powerUp.texture.key;
            const currentIndex = textures.indexOf(currentKey);
            const nextIndex = (currentIndex + 1) % textures.length;
            powerUp.setTexture(textures[nextIndex]);
          } else {
            sparkleEvent.destroy();
          }
        },
        loop: true,
      });
      powerUp.setData('sparkleEvent', sparkleEvent);
    }
  }

  private createShieldEffect(): void {
    if (this.shieldSprite) {
      this.shieldSprite.destroy();
    }

    this.shieldSprite = this.add.arc(
      this.player.x,
      this.player.y,
      PLAYER_CONFIG.width * 0.8,
      0,
      360,
      false,
      parseInt(POWERUP_CONFIG.types.shield.color.replace('#', ''), 16),
      0.3
    );
    this.shieldSprite.setStrokeStyle(2, parseInt(POWERUP_CONFIG.types.shield.color.replace('#', ''), 16));
  }

  private createExplosion(x: number, y: number, alienType: AlienType): void {
    const color = parseInt(ALIEN_CONFIG.types[alienType].color.replace('#', ''), 16);

    for (let i = 0; i < VISUAL_CONFIG.maxParticles; i++) {
      const angle = (i / VISUAL_CONFIG.maxParticles) * Math.PI * 2;
      const particle = this.add.arc(x, y, 3, 0, 360, false, color);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 40,
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => particle.destroy(),
      });
    }
  }

  private createSmallExplosion(x: number, y: number): void {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const particle = this.add.arc(x, y, 2, 0, 360, false, 0xffffff);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 20,
        y: y + Math.sin(angle) * 20,
        alpha: 0,
        duration: 200,
        onComplete: () => particle.destroy(),
      });
    }
  }

  private checkWaveClear(): void {
    if (this.formationState.aliveCount === 0) {
      this.levelComplete();
    }
  }

  private levelComplete(): void {
    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];

    // Calculate stats
    const accuracy = this.gameState.shotsFired > 0
      ? Math.round((this.gameState.shotsHit / this.gameState.shotsFired) * 100)
      : 0;
    const timeSpent = this.time.now - this.gameState.levelStartTime;

    // Emit level completed
    if (this.eventHandlers.onLevelCompleted) {
      this.eventHandlers.onLevelCompleted({
        level: this.gameState.currentLevel,
        score: this.gameState.score,
        aliensDestroyed: this.gameState.aliensDestroyedThisLevel,
        accuracy,
        timeSpent,
      });
    }

    // Award bonus life if applicable
    if (levelConfig.bonusLife) {
      const previousLives = this.gameState.lives;
      this.gameState.lives = Math.min(this.gameState.lives + 1, 5);
      this.emitLivesChange(this.gameState.lives, previousLives, 'bonus_life');
    }

    // Check for victory
    if (this.gameState.currentLevel >= LEVEL_CONFIGS.length) {
      this.endGame('player');
      return;
    }

    // Play level complete sound
    this.playSound(AUDIO_CONFIG.sounds.levelComplete);

    // Transition to next level
    this.gameState.phase = 'level_complete';
    this.emitPhaseChange('level_complete');

    // Auto-continue after delay
    this.time.delayedCall(2000, () => {
      this.continueToNextLevel();
    });
  }

  private endGame(winner: 'player' | 'fud'): void {
    // Guard against double-calling endGame (prevents sound playing twice)
    if (this.gameState.phase === 'victory' || this.gameState.phase === 'defeat') {
      return;
    }

    this.gameState.phase = winner === 'player' ? 'victory' : 'defeat';
    this.gameState.winner = winner;

    // Stop music
    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
    }

    // Calculate final accuracy
    const accuracy = this.gameState.shotsFired > 0
      ? Math.round((this.gameState.shotsHit / this.gameState.shotsFired) * 100)
      : 0;

    // Check high score
    const isNewHighScore = this.gameState.score > this.gameState.highScore;
    if (isNewHighScore) {
      const previousHighScore = this.gameState.highScore;
      this.gameState.highScore = this.gameState.score;

      if (this.eventHandlers.onNewHighScore) {
        this.eventHandlers.onNewHighScore({
          score: this.gameState.score,
          previousHighScore,
        });
      }
    }

    // Play appropriate sound
    if (winner === 'player') {
      this.playSound(AUDIO_CONFIG.sounds.gameWin);
    } else {
      this.playSound(AUDIO_CONFIG.sounds.gameLose);
    }

    // Emit events
    this.emitPhaseChange(this.gameState.phase);

    if (this.eventHandlers.onGameEnded) {
      this.eventHandlers.onGameEnded({
        winner,
        score: this.gameState.score,
        levelReached: this.gameState.currentLevel,
        totalAliensDestroyed: this.gameState.totalAliensDestroyed,
        accuracy,
        gameTime: this.gameState.gameTime,
        isNewHighScore,
      });
    }
  }

  private playSound(key: string): void {
    if (this.gameState.isMuted) return;

    try {
      this.sound.play(key, { volume: this.gameState.sfxVolume });
    } catch (e) {
      // Audio not loaded yet
    }
  }

  // Event emitters
  private emitPhaseChange(phase: GamePhase, previousPhase?: GamePhase): void {
    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase, previousPhase });
    }
  }

  private emitScoreUpdate(pointsAdded: number, alienType: AlienType): void {
    // Emit Phaser event for UIScene
    this.events.emit('scoreUpdated', { score: this.gameState.score });
    // Emit React callback
    if (this.eventHandlers.onScoreUpdated) {
      this.eventHandlers.onScoreUpdated({
        score: this.gameState.score,
        pointsAdded,
        alienType,
      });
    }
  }

  private emitLivesChange(lives: number, previousLives: number, reason: 'alien_hit' | 'alien_collision' | 'bonus_life' | 'game_start'): void {
    // Emit Phaser event for UIScene
    this.events.emit('livesUpdated', { lives });
    // Emit React callback
    if (this.eventHandlers.onLivesChanged) {
      this.eventHandlers.onLivesChanged({ lives, previousLives, reason });
    }
  }

  private emitLevelChange(level: number, previousLevel?: number): void {
    // Emit Phaser event for UIScene
    this.events.emit('levelUpdated', { level });
    // Emit React callback
    if (this.eventHandlers.onLevelChanged) {
      this.eventHandlers.onLevelChanged({ level, previousLevel });
    }
  }

  private emitAlienDestroyed(alienType: AlienType, points: number, x: number, y: number): void {
    if (this.eventHandlers.onAlienDestroyed) {
      this.eventHandlers.onAlienDestroyed({
        alienType,
        points,
        x,
        y,
        totalDestroyed: this.gameState.totalAliensDestroyed,
      });
    }
  }

  // Public methods
  public pauseGame(): void {
    if (this.gameState.phase === 'playing') {
      this.gameState.phase = 'paused';
      this.emitPhaseChange('paused');
      if (this.eventHandlers.onShowPauseMenu) {
        this.eventHandlers.onShowPauseMenu();
      }
    }
  }

  public resumeGame(): void {
    if (this.gameState.phase === 'paused') {
      this.gameState.phase = 'playing';
      this.emitPhaseChange('playing');
    }
  }

  public restartGame(): void {
    // Reset game state
    this.gameState = {
      phase: 'ready',
      currentLevel: 1,
      score: 0,
      highScore: this.gameState.highScore,
      lives: PLAYER_CONFIG.initialLives,
      gameTime: 0,
      levelStartTime: 0,
      aliensDestroyedThisLevel: 0,
      totalAliensDestroyed: 0,
      shotsFired: 0,
      shotsHit: 0,
      lastAlienShootTime: 0,
      isMuted: this.gameState.isMuted,
      musicVolume: this.gameState.musicVolume,
      sfxVolume: this.gameState.sfxVolume,
      winner: null,
    };

    // Reset player position
    this.player.x = CANVAS_CONFIG.width / 2;
    this.player.setAlpha(1);
    this.isInvincible = false;

    // Clear projectiles and power-ups
    this.playerProjectiles.clear(true, true);
    this.alienProjectiles.clear(true, true);
    this.powerUps.clear(true, true);

    // Clear active power-up
    if (this.shieldSprite) {
      this.shieldSprite.destroy();
      this.shieldSprite = null;
    }
    this.activePowerUp = null;

    // Recreate alien formation
    this.createAlienFormation();

    // Start game
    this.startGame();
  }

  public continueToNextLevel(): void {
    this.gameState.currentLevel++;
    this.gameState.aliensDestroyedThisLevel = 0;
    this.gameState.levelStartTime = this.time.now;

    // Clear projectiles
    this.playerProjectiles.clear(true, true);
    this.alienProjectiles.clear(true, true);

    // Reset player position
    this.player.x = CANVAS_CONFIG.width / 2;

    // Create new formation
    this.createAlienFormation();

    // Emit level change
    this.emitLevelChange(this.gameState.currentLevel, this.gameState.currentLevel - 1);

    // Resume playing
    this.gameState.phase = 'playing';
    this.emitPhaseChange('playing');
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

    if (this.eventHandlers.onAudioStateChanged) {
      this.eventHandlers.onAudioStateChanged({
        isMuted: this.gameState.isMuted,
        musicVolume: this.gameState.musicVolume,
        sfxVolume: this.gameState.sfxVolume,
      });
    }
  }

  public setVolume(music: number, sfx: number): void {
    this.gameState.musicVolume = music;
    this.gameState.sfxVolume = sfx;

    if (this.backgroundMusic && 'setVolume' in this.backgroundMusic) {
      (this.backgroundMusic as Phaser.Sound.WebAudioSound).setVolume(music);
    }
  }

  public getCurrentPhase(): GamePhase {
    return this.gameState.phase;
  }

  public getCurrentLevel(): number {
    return this.gameState.currentLevel;
  }

  public getCurrentScore(): number {
    return this.gameState.score;
  }

  public getRemainingLives(): number {
    return this.gameState.lives;
  }

  public setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }
}
