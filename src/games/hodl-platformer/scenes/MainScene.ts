/**
 * MainScene
 * Core gameplay scene for Hodl's Ultimate Challenge platformer.
 * Handles player physics, enemies, hazards, collectibles, and level progression.
 */

import Phaser from 'phaser';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PHYSICS_CONFIG,
  SCORE_CONFIG,
  TIMING_CONFIG,
  POWERUP_CONFIG,
  AUDIO_CONFIG,
  VISUAL_CONFIG,
  PLAYER_CONFIG,
  BOSS_CONFIG,
  COMBO_CONFIG,
} from '../config';
import { getLevelConfig, ALL_LEVELS } from '../levels';
import type {
  GamePhase,
  GameEventHandlers,
  PowerUpType,
  InputState,
  LevelConfig,
  EnemySpawnConfig,
  HazardConfig,
  BossState,
} from '../types';

interface GameState {
  phase: GamePhase;
  currentLevel: number;
  score: number;
  lives: number;
  tokensCollected: number;
  totalTokens: number;
  elapsedTime: number;
  levelStartTime: number;
  activePowerUp: PowerUpType | null;
  powerUpRemaining: number;
  lastCheckpointId: string | null;
  lastCheckpointX: number;
  lastCheckpointY: number;
  isMuted: boolean;
  isInvincible: boolean;
  invincibilityTimer: number;
  slowTimeActive: boolean;
  canShoot: boolean;
  lastShotTime: number;
  // Combo system
  comboCount: number;
  comboTimer: number;
  stompStreak: number;
}

interface BossGameState {
  active: boolean;
  health: number;
  maxHealth: number;
  state: BossState;
  stateTimer: number;
  attackCooldown: number;
  isVulnerable: boolean;
  sprite: Phaser.Physics.Arcade.Sprite | null;
}

export class MainScene extends Phaser.Scene {
  // Player
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerFacing: 'left' | 'right' = 'right';
  private isJumping = false;
  private jumpHoldTime = 0;
  private isGrounded = false;

  // Double jump system
  private jumpCount = 0;                  // Track jumps (0=grounded, 1=first jump, 2=double jump)
  private coyoteTimer = 0;                // Grace period after leaving platform
  private jumpBufferTimer = 0;            // Buffer for early jump input
  private wasGrounded = false;            // Track previous frame's grounded state
  private lastVelocityY = 0;              // Track fall velocity for landing effects

  // Level elements
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatforms!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private hazards!: Phaser.Physics.Arcade.Group;
  private collectibles!: Phaser.Physics.Arcade.Group;
  private powerups!: Phaser.Physics.Arcade.Group;
  private checkpoints!: Phaser.Physics.Arcade.Group;
  private projectiles!: Phaser.Physics.Arcade.Group;

  // Background layers
  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMid!: Phaser.GameObjects.TileSprite;
  private bgNear!: Phaser.GameObjects.TileSprite;

  // Exit zone
  private exitZone!: Phaser.GameObjects.Zone;

  // Boss
  private boss: BossGameState = {
    active: false,
    health: 5,
    maxHealth: 5,
    state: 'idle',
    stateTimer: 0,
    attackCooldown: 0,
    isVulnerable: true,
    sprite: null,
  };

  // Game state
  private gameState: GameState = {
    phase: 'loading',
    currentLevel: 1,
    score: 0,
    lives: 3,
    tokensCollected: 0,
    totalTokens: 0,
    elapsedTime: 0,
    levelStartTime: 0,
    activePowerUp: null,
    powerUpRemaining: 0,
    lastCheckpointId: null,
    lastCheckpointX: 64,
    lastCheckpointY: 350,
    isMuted: false,
    isInvincible: false,
    invincibilityTimer: 0,
    slowTimeActive: false,
    canShoot: false,
    lastShotTime: 0,
    comboCount: 0,
    comboTimer: 0,
    stompStreak: 0,
  };

  // Input
  private input_state: InputState = {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    jumpReleased: false,
    shoot: false,
    pause: false,
  };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shootKey!: Phaser.Input.Keyboard.Key;

  // Mobile controls
  private mobileControls: Phaser.GameObjects.Sprite[] = [];
  private isMobile = false;
  private mobileInput = { left: false, right: false, jump: false, shoot: false };

  // Event handlers
  private eventHandlers: GameEventHandlers = {};

  // Audio
  private bgMusic: Phaser.Sound.BaseSound | null = null;

  // Current level config
  private levelConfig!: LevelConfig;

  constructor() {
    super({ key: 'MainScene' });
  }

  init(data: { level?: number; eventHandlers?: GameEventHandlers }): void {
    this.gameState.currentLevel = data.level || 1;
    if (data.eventHandlers) {
      this.eventHandlers = data.eventHandlers;
    }
    this.resetGameState();
  }

  create(): void {
    // Get level config
    const config = getLevelConfig(this.gameState.currentLevel);
    if (!config) {
      console.error(`Level ${this.gameState.currentLevel} not found!`);
      return;
    }
    this.levelConfig = config;

    // Setup world bounds
    this.physics.world.setBounds(0, 0, config.width, CANVAS_HEIGHT);

    // Create background
    this.createBackground();

    // Create level elements
    this.createPlatforms();
    this.createEnemies();
    this.createHazards();
    this.createCollectibles();
    this.createPowerUps();
    this.createCheckpoints();
    this.createExit();

    // Create player
    this.createPlayer();

    // Setup camera
    this.cameras.main.setBounds(0, 0, config.width, CANVAS_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Setup input
    this.setupInput();

    // Create projectiles group (must be before setupCollisions)
    this.projectiles = this.physics.add.group();

    // Setup collisions
    this.setupCollisions();

    // Create mobile controls for all devices (works with touch and mouse)
    this.isMobile = true;
    this.createMobileControls();

    // Launch UI scene
    this.scene.launch('UIScene', { mainScene: this });

    // Start game
    this.startLevel();
  }

  update(_time: number, delta: number): void {
    if (this.gameState.phase !== 'playing' && this.gameState.phase !== 'boss_fight') {
      return;
    }

    // Apply slow time modifier
    const timeMod = this.gameState.slowTimeActive ? 0.5 : 1;
    const adjustedDelta = delta * timeMod;

    // Update elapsed time
    this.gameState.elapsedTime += delta;

    // Handle input
    this.handleInput();

    // Update player
    this.updatePlayer(adjustedDelta);

    // Update enemies
    this.updateEnemies(adjustedDelta);

    // Update hazards
    this.updateHazards(adjustedDelta);

    // Update power-up timer
    this.updatePowerUp(delta);

    // Update invincibility
    this.updateInvincibility(delta);

    // Update combo timer
    this.updateCombo(delta);

    // Update boss if active
    if (this.boss.active) {
      this.updateBoss(adjustedDelta);
    }

    // Update parallax
    this.updateParallax();

    // Emit time update
    this.events.emit('timeUpdated', { elapsedTime: this.gameState.elapsedTime });
  }

  private resetGameState(): void {
    this.gameState = {
      ...this.gameState,
      phase: 'loading',
      score: 0,
      lives: 3,
      tokensCollected: 0,
      totalTokens: 0,
      elapsedTime: 0,
      levelStartTime: 0,
      activePowerUp: null,
      powerUpRemaining: 0,
      lastCheckpointId: null,
      isInvincible: false,
      invincibilityTimer: 0,
      slowTimeActive: false,
      canShoot: false,
      lastShotTime: 0,
      comboCount: 0,
      comboTimer: 0,
      stompStreak: 0,
    };
    this.boss = {
      active: false,
      health: BOSS_CONFIG.health,
      maxHealth: BOSS_CONFIG.health,
      state: 'idle',
      stateTimer: 0,
      attackCooldown: 0,
      isVulnerable: true,
      sprite: null,
    };
  }

  private createBackground(): void {
    const bg = this.levelConfig.background;
    const width = this.levelConfig.width;

    // Create tile sprites for parallax
    this.bgFar = this.add.tileSprite(0, 0, width, CANVAS_HEIGHT, bg.farLayer);
    this.bgFar.setOrigin(0, 0);
    this.bgFar.setScrollFactor(0);
    this.bgFar.setDepth(-30);

    this.bgMid = this.add.tileSprite(0, 0, width, CANVAS_HEIGHT, bg.midLayer);
    this.bgMid.setOrigin(0, 0);
    this.bgMid.setScrollFactor(0);
    this.bgMid.setDepth(-20);

    this.bgNear = this.add.tileSprite(0, 0, width, CANVAS_HEIGHT, bg.nearLayer);
    this.bgNear.setOrigin(0, 0);
    this.bgNear.setScrollFactor(0);
    this.bgNear.setDepth(-10);

    // Apply tint if specified
    if (bg.tint) {
      this.bgFar.setTint(bg.tint);
      this.bgMid.setTint(bg.tint);
      this.bgNear.setTint(bg.tint);
    }
  }

  private updateParallax(): void {
    const cam = this.cameras.main;
    const factors = this.levelConfig.background.parallaxFactors;

    this.bgFar.tilePositionX = cam.scrollX * factors[0];
    this.bgMid.tilePositionX = cam.scrollX * factors[1];
    this.bgNear.tilePositionX = cam.scrollX * factors[2];
  }

  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();
    this.movingPlatforms = this.physics.add.group({ allowGravity: false });

    const tileKey = `platform_${this.levelConfig.theme}`;

    for (const platConfig of this.levelConfig.platforms) {
      if (platConfig.type === 'moving' && platConfig.movement) {
        // Moving platform
        const plat = this.movingPlatforms.create(platConfig.x, platConfig.y, tileKey) as Phaser.Physics.Arcade.Sprite;
        plat.setDisplaySize(platConfig.width, 32);
        plat.body?.setSize(platConfig.width, 32);
        plat.setImmovable(true);
        (plat as unknown as { movementConfig: typeof platConfig.movement }).movementConfig = platConfig.movement;
        (plat as unknown as { pathIndex: number }).pathIndex = 0;
        (plat as unknown as { direction: number }).direction = 1;
      } else {
        // Static platform
        const tileWidth = 32;
        const numTiles = Math.ceil(platConfig.width / tileWidth);

        for (let i = 0; i < numTiles; i++) {
          const x = platConfig.x + i * tileWidth + tileWidth / 2;
          const plat = this.platforms.create(x, platConfig.y, tileKey) as Phaser.Physics.Arcade.Sprite;
          plat.setDisplaySize(tileWidth, 32);
          plat.refreshBody();
        }
      }
    }
  }

  private createEnemies(): void {
    this.enemies = this.physics.add.group();

    for (const enemyConfig of this.levelConfig.enemies) {
      this.spawnEnemy(enemyConfig);
    }
  }

  private spawnEnemy(config: EnemySpawnConfig): Phaser.Physics.Arcade.Sprite {
    let textureKey = 'terminal_idle';
    let canBeStomped = true;

    switch (config.type) {
      case 'terminal_block':
        textureKey = 'terminal_idle';
        canBeStomped = false;
        break;
      case 'cursor':
        textureKey = 'terminal_walk1';
        break;
      case 'time_clock':
        textureKey = 'time_fly1';
        break;
      case 'gear':
        textureKey = 'hazard_gear';
        canBeStomped = false;
        break;
      case 'fear_alien':
        textureKey = 'fud_idle';
        break;
      case 'uncertainty_alien':
        textureKey = 'fud_move1';
        break;
      case 'doubt_alien':
        textureKey = 'fud_idle';
        break;
    }

    const enemy = this.enemies.create(config.x, config.y, textureKey) as Phaser.Physics.Arcade.Sprite;
    enemy.setScale(PLAYER_CONFIG.spriteScale);
    enemy.setData('config', config);
    enemy.setData('canBeStomped', canBeStomped);
    enemy.setData('type', config.type);
    enemy.setData('points', SCORE_CONFIG.enemyStompPoints);

    // Tighten enemy hitbox significantly so player must actually touch them
    const enemyBody = enemy.body as Phaser.Physics.Arcade.Body;
    if (enemyBody) {
      // Reduce hitbox to 60% of sprite size, centered
      const hitboxWidth = enemy.width * 0.5;
      const hitboxHeight = enemy.height * 0.6;
      enemyBody.setSize(hitboxWidth, hitboxHeight);
      enemyBody.setOffset(
        (enemy.width - hitboxWidth) / 2,
        (enemy.height - hitboxHeight) / 2
      );
    }

    // Set movement pattern data
    enemy.setData('movement', config.movement);
    enemy.setData('startX', config.x);
    enemy.setData('startY', config.y);
    enemy.setData('direction', 1);
    enemy.setData('timer', 0);

    // Shooter enemies
    if (config.type === 'doubt_alien') {
      enemy.setData('shootInterval', config.shootInterval || 2000);
      enemy.setData('lastShot', 0);
    }

    // Set physics properties based on movement type
    const body = enemy.body as Phaser.Physics.Arcade.Body;
    if (body) {
      if (config.movement.type === 'stationary') {
        enemy.setImmovable(true);
        body.allowGravity = false;
      } else if (config.movement.type === 'flying' || config.movement.type === 'rotating' || config.type === 'gear') {
        // Flying and rotating enemies don't use gravity and move freely
        body.allowGravity = false;
        // Mark as flying so we can exclude from platform collisions
        enemy.setData('isFlying', true);
      } else if (config.movement.type === 'erratic') {
        // Erratic enemies float and don't collide with platforms
        body.allowGravity = false;
        enemy.setData('isFlying', true);
      }
    }

    return enemy;
  }

  private updateEnemies(delta: number): void {
    this.enemies.getChildren().forEach((obj) => {
      const enemy = obj as Phaser.Physics.Arcade.Sprite;
      if (!enemy.active) return;

      const movement = enemy.getData('movement');
      const type = enemy.getData('type');

      switch (movement.type) {
        case 'horizontal_patrol':
          this.updatePatrolEnemy(enemy, movement, delta);
          break;
        case 'flying':
          this.updateFlyingEnemy(enemy, movement, delta);
          break;
        case 'erratic':
          this.updateErraticEnemy(enemy, movement, delta);
          break;
        case 'rotating':
          this.updateRotatingEnemy(enemy, movement, delta);
          break;
      }

      // Handle shooting for doubt aliens
      if (type === 'doubt_alien') {
        this.updateShooterEnemy(enemy, delta);
      }
    });
  }

  private updatePatrolEnemy(enemy: Phaser.Physics.Arcade.Sprite, movement: { minX: number; maxX: number; speed: number }, _delta: number): void {
    let dir = enemy.getData('direction') as number;
    const speed = movement.speed * (this.gameState.slowTimeActive ? 0.5 : 1);

    enemy.setVelocityX(speed * dir);

    if (enemy.x <= movement.minX) {
      dir = 1;
      enemy.setFlipX(false);
    } else if (enemy.x >= movement.maxX) {
      dir = -1;
      enemy.setFlipX(true);
    }

    enemy.setData('direction', dir);
  }

  private updateFlyingEnemy(enemy: Phaser.Physics.Arcade.Sprite, movement: { path: { x: number; y: number }[]; speed: number }, _delta: number): void {
    const path = movement.path;
    let pathIndex = enemy.getData('pathIndex') as number || 0;
    const target = path[pathIndex];
    const speed = movement.speed * (this.gameState.slowTimeActive ? 0.5 : 1);

    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 10) {
      pathIndex = (pathIndex + 1) % path.length;
      enemy.setData('pathIndex', pathIndex);
    } else {
      const vx = (dx / dist) * speed;
      const vy = (dy / dist) * speed;
      enemy.setVelocity(vx, vy);
    }

    enemy.setFlipX(enemy.body?.velocity.x! < 0);
  }

  private updateErraticEnemy(enemy: Phaser.Physics.Arcade.Sprite, movement: { baseSpeed: number; changeInterval: number }, delta: number): void {
    let timer = enemy.getData('timer') as number || 0;
    timer += delta;

    if (timer >= movement.changeInterval) {
      timer = 0;
      const speed = movement.baseSpeed * (this.gameState.slowTimeActive ? 0.5 : 1);
      const angle = Math.random() * Math.PI * 2;
      enemy.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed * 0.5);
      enemy.setFlipX(enemy.body?.velocity.x! < 0);
    }

    enemy.setData('timer', timer);
  }

  private updateRotatingEnemy(enemy: Phaser.Physics.Arcade.Sprite, movement: { centerX: number; centerY: number; radius: number; speed: number }, delta: number): void {
    let angle = enemy.getData('angle') as number || 0;
    const speed = movement.speed * (this.gameState.slowTimeActive ? 0.5 : 1);
    angle += speed * delta / 1000;

    enemy.x = movement.centerX + Math.cos(angle) * movement.radius;
    enemy.y = movement.centerY + Math.sin(angle) * movement.radius;
    enemy.setRotation(angle);

    enemy.setData('angle', angle);
  }

  private updateShooterEnemy(enemy: Phaser.Physics.Arcade.Sprite, delta: number): void {
    let lastShot = enemy.getData('lastShot') as number || 0;
    const interval = enemy.getData('shootInterval') as number;

    lastShot += delta;

    if (lastShot >= interval) {
      lastShot = 0;
      this.enemyShoot(enemy);
    }

    enemy.setData('lastShot', lastShot);
  }

  private enemyShoot(enemy: Phaser.Physics.Arcade.Sprite): void {
    const projectile = this.projectiles.create(enemy.x, enemy.y, 'projectile_enemy') as Phaser.Physics.Arcade.Sprite;
    projectile.setData('owner', 'enemy');

    // Shoot toward player
    const dx = this.player.x - enemy.x;
    const dy = this.player.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = 200 * (this.gameState.slowTimeActive ? 0.5 : 1);

    projectile.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    if (projectile.body) (projectile.body as Phaser.Physics.Arcade.Body).allowGravity = false;

    // Destroy after 3 seconds
    this.time.delayedCall(3000, () => {
      if (projectile.active) projectile.destroy();
    });
  }

  private createHazards(): void {
    this.hazards = this.physics.add.group({ allowGravity: false });

    for (const hazardConfig of this.levelConfig.hazards) {
      this.createHazard(hazardConfig);
    }
  }

  private createHazard(config: HazardConfig): void {
    let textureKey = 'hazard_cursor';

    switch (config.type) {
      case 'pit':
        // Pits are invisible death zones
        const pitZone = this.add.zone(config.x + config.width / 2, config.y + config.height / 2, config.width, config.height);
        this.physics.world.enable(pitZone);
        (pitZone.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        pitZone.setData('type', 'pit');
        this.hazards.add(pitZone as unknown as Phaser.Physics.Arcade.Sprite);
        return;
      case 'cursor_barrier':
        textureKey = 'hazard_cursor';
        break;
      case 'pendulum':
        textureKey = 'hazard_pendulum';
        break;
      case 'conveyor_belt':
        textureKey = 'hazard_conveyor';
        break;
      case 'doubt_fog':
        textureKey = 'hazard_doubt_fog';
        break;
      case 'fear_zone':
        textureKey = 'hazard_fear_zone';
        break;
    }

    const hazard = this.hazards.create(config.x + config.width / 2, config.y + config.height / 2, textureKey) as Phaser.Physics.Arcade.Sprite;
    hazard.setDisplaySize(config.width, config.height);
    hazard.setData('config', config);
    hazard.setData('type', config.type);
    hazard.setData('timer', 0);
    hazard.setData('active', true);

    // Ensure hazards don't block player movement (overlap only, no collision)
    const hazardBody = hazard.body as Phaser.Physics.Arcade.Body;
    if (hazardBody) {
      hazardBody.setImmovable(true);
      hazardBody.setAllowGravity(false);
    }

    // Special setup for blinking barriers
    if (config.type === 'cursor_barrier') {
      hazard.setData('blinkOn', config.properties?.blinkOn || 1000);
      hazard.setData('blinkOff', config.properties?.blinkOff || 1000);
    }

    // Pendulum setup
    if (config.type === 'pendulum') {
      hazard.setData('swingAngle', config.properties?.swingAngle || 60);
      hazard.setData('swingSpeed', config.properties?.swingSpeed || 2);
      hazard.setData('pivotY', config.y - 80);
    }

    // Conveyor setup
    if (config.type === 'conveyor_belt') {
      hazard.setData('pushForce', config.properties?.pushForce || 50);
      hazard.setData('pushDirection', config.properties?.pushDirection || 'left');
    }

    // Zone hazards (fog, fear) are semi-transparent
    if (config.type === 'doubt_fog' || config.type === 'fear_zone') {
      hazard.setAlpha(config.type === 'doubt_fog' ? 0.7 : 0.4);
    }
  }

  private updateHazards(delta: number): void {
    this.hazards.getChildren().forEach((obj) => {
      const hazard = obj as Phaser.Physics.Arcade.Sprite;
      const type = hazard.getData('type');

      switch (type) {
        case 'cursor_barrier':
          this.updateBlinkingHazard(hazard, delta);
          break;
        case 'pendulum':
          this.updatePendulum(hazard, delta);
          break;
      }
    });
  }

  private updateBlinkingHazard(hazard: Phaser.Physics.Arcade.Sprite, delta: number): void {
    let timer = hazard.getData('timer') as number;
    const isActive = hazard.getData('active') as boolean;
    const blinkOn = hazard.getData('blinkOn') as number;
    const blinkOff = hazard.getData('blinkOff') as number;

    timer += delta;
    const interval = isActive ? blinkOn : blinkOff;

    if (timer >= interval) {
      timer = 0;
      const newActive = !isActive;
      hazard.setData('active', newActive);
      hazard.setVisible(newActive);
      if (hazard.body) hazard.body.enable = newActive;
    }

    hazard.setData('timer', timer);
  }

  private updatePendulum(hazard: Phaser.Physics.Arcade.Sprite, delta: number): void {
    const config = hazard.getData('config') as HazardConfig;
    let timer = hazard.getData('timer') as number;
    const swingAngle = hazard.getData('swingAngle') as number;
    const swingSpeed = hazard.getData('swingSpeed') as number;
    const pivotY = hazard.getData('pivotY') as number;

    timer += delta / 1000 * swingSpeed * (this.gameState.slowTimeActive ? 0.5 : 1);

    const angle = Math.sin(timer) * (swingAngle * Math.PI / 180);
    const ropeLength = 80;

    hazard.x = config.x + config.width / 2 + Math.sin(angle) * ropeLength;
    hazard.y = pivotY + Math.cos(angle) * ropeLength;
    hazard.setRotation(angle);

    hazard.setData('timer', timer);
  }

  private createCollectibles(): void {
    this.collectibles = this.physics.add.group({ allowGravity: false });

    for (const collectConfig of this.levelConfig.collectibles) {
      const textureKey = collectConfig.type === 'ai_token' ? 'token' : 'heart_pickup';
      const collectible = this.collectibles.create(collectConfig.x, collectConfig.y, textureKey) as Phaser.Physics.Arcade.Sprite;

      if (collectConfig.type === 'ai_token') {
        collectible.setScale(0.8);
        this.gameState.totalTokens++;
      } else {
        // Heart PNG is 177x196, scale down to ~20px
        collectible.setScale(0.12);
      }

      collectible.setData('type', collectConfig.type);
      collectible.setData('id', collectConfig.id);

      // Add floating animation
      this.tweens.add({
        targets: collectible,
        y: collectConfig.y - 5,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private createPowerUps(): void {
    this.powerups = this.physics.add.group({ allowGravity: false });

    for (const powerupConfig of this.levelConfig.powerups) {
      // Use procedural powerup textures with meaningful icons
      let textureKey = 'powerup_speed';
      switch (powerupConfig.type) {
        case 'speed_boost':
          textureKey = 'powerup_speed';
          break;
        case 'slow_time':
          textureKey = 'powerup_slowtime';
          break;
        case 'shield':
          textureKey = 'powerup_shield';
          break;
        case 'rapid_fire':
          textureKey = 'powerup_rapidfire';
          break;
      }

      const powerup = this.powerups.create(powerupConfig.x, powerupConfig.y, textureKey) as Phaser.Physics.Arcade.Sprite;
      powerup.setData('type', powerupConfig.type);
      powerup.setData('id', powerupConfig.id);

      // Add floating animation (like tokens)
      this.tweens.add({
        targets: powerup,
        y: powerupConfig.y - 5,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Add pulsing scale animation
      this.tweens.add({
        targets: powerup,
        scale: { from: 0.9, to: 1.1 },
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private createCheckpoints(): void {
    this.checkpoints = this.physics.add.group({ allowGravity: false });

    for (const cpConfig of this.levelConfig.checkpoints) {
      const checkpoint = this.checkpoints.create(cpConfig.x, cpConfig.y, 'checkpoint_inactive') as Phaser.Physics.Arcade.Sprite;
      checkpoint.setOrigin(0.5, 1);
      checkpoint.setData('id', cpConfig.id);
      checkpoint.setData('activated', false);
      checkpoint.setData('order', cpConfig.order);
    }
  }

  private createExit(): void {
    const exitConfig = this.levelConfig.exit;
    this.exitZone = this.add.zone(exitConfig.x + exitConfig.width / 2, exitConfig.y + exitConfig.height / 2, exitConfig.width, exitConfig.height);
    this.physics.world.enable(this.exitZone);
    (this.exitZone.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);

    // Visual indicator for exit
    let exitSprite: Phaser.GameObjects.Sprite;
    if (exitConfig.type === 'portal') {
      // Create glowing portal effect
      exitSprite = this.add.sprite(exitConfig.x + exitConfig.width / 2, exitConfig.y + exitConfig.height / 2, 'particle_orange');
      exitSprite.setScale(3);
      exitSprite.setAlpha(0.6);
      this.tweens.add({
        targets: exitSprite,
        scale: { from: 2.5, to: 3.5 },
        alpha: { from: 0.4, to: 0.8 },
        duration: 800,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  private createPlayer(): void {
    const spawn = this.levelConfig.playerSpawn;
    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'hodl_idle');
    this.player.setScale(PLAYER_CONFIG.spriteScale);
    this.player.setAngle(0); // Ensure no rotation
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);

    // Tight hitbox - player should need to actually touch enemies to get hit
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    // Reduce to 50% width and 70% height for fair collisions
    const hitboxWidth = this.player.width * 0.5;
    const hitboxHeight = this.player.height * 0.7;
    body.setSize(hitboxWidth, hitboxHeight);
    body.setOffset(
      (this.player.width - hitboxWidth) / 2,
      (this.player.height - hitboxHeight) / 2
    );
    body.setMaxVelocityY(PHYSICS_CONFIG.terminalVelocity);

    // Create animations
    this.createPlayerAnimations();

    // Set initial checkpoint to spawn
    this.gameState.lastCheckpointX = spawn.x;
    this.gameState.lastCheckpointY = spawn.y;
  }

  private createPlayerAnimations(): void {
    // Idle animation
    if (!this.anims.exists('player_idle')) {
      this.anims.create({
        key: 'player_idle',
        frames: [
          { key: 'hodl_idle' },
          { key: 'hodl_idle2' },
        ],
        frameRate: 2,
        repeat: -1,
      });
    }

    // Run animation
    if (!this.anims.exists('player_run')) {
      this.anims.create({
        key: 'player_run',
        frames: [
          { key: 'hodl_walk1' },
          { key: 'hodl_walk2' },
          { key: 'hodl_walk3' },
          { key: 'hodl_walk4' },
        ],
        frameRate: 10,
        repeat: -1,
      });
    }

    // Jump animation
    if (!this.anims.exists('player_jump')) {
      this.anims.create({
        key: 'player_jump',
        frames: [
          { key: 'hodl_jump1' },
          { key: 'hodl_jump2' },
        ],
        frameRate: 8,
        repeat: 0,
      });
    }

    // Fall animation
    if (!this.anims.exists('player_fall')) {
      this.anims.create({
        key: 'player_fall',
        frames: [{ key: 'hodl_fall' }],
        frameRate: 1,
        repeat: 0,
      });
    }

    // Hurt animation
    if (!this.anims.exists('player_hurt')) {
      this.anims.create({
        key: 'player_hurt',
        frames: [{ key: 'hodl_knockdown' }],
        frameRate: 1,
        repeat: 0,
      });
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
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.shootKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);

      this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
      this.input.keyboard.on('keydown-P', () => this.pauseGame());
    }
  }

  private handleInput(): void {
    const prevJump = this.input_state.jump;

    // Read keyboard state fresh each frame
    const keyLeft = this.cursors?.left.isDown || this.wasd?.A.isDown || false;
    const keyRight = this.cursors?.right.isDown || this.wasd?.D.isDown || false;
    const keyJump = this.cursors?.up.isDown || this.wasd?.W.isDown || this.spaceKey?.isDown || false;
    const keyShoot = this.shootKey?.isDown || false;

    // Combine mobile (persistent until pointerup) and keyboard (instantaneous)
    this.input_state.left = this.mobileInput.left || keyLeft;
    this.input_state.right = this.mobileInput.right || keyRight;
    this.input_state.jump = this.mobileInput.jump || keyJump;
    this.input_state.shoot = this.mobileInput.shoot || keyShoot;

    this.input_state.jumpPressed = this.input_state.jump && !prevJump;
    this.input_state.jumpReleased = !this.input_state.jump && prevJump;
  }

  private createMobileControls(): void {
    const padding = 20;
    const btnY = CANVAS_HEIGHT - 60;

    // Left button
    const leftBtn = this.add.sprite(padding + 40, btnY, 'mobile_left')
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive()
      .setAlpha(0.7);

    leftBtn.on('pointerdown', () => { this.mobileInput.left = true; });
    leftBtn.on('pointerup', () => { this.mobileInput.left = false; });
    leftBtn.on('pointerout', () => { this.mobileInput.left = false; });

    // Right button
    const rightBtn = this.add.sprite(padding + 120, btnY, 'mobile_right')
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive()
      .setAlpha(0.7);

    rightBtn.on('pointerdown', () => { this.mobileInput.right = true; });
    rightBtn.on('pointerup', () => { this.mobileInput.right = false; });
    rightBtn.on('pointerout', () => { this.mobileInput.right = false; });

    // Jump button
    const jumpBtn = this.add.sprite(CANVAS_WIDTH - padding - 50, btnY, 'mobile_jump')
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive()
      .setAlpha(0.7);

    jumpBtn.on('pointerdown', () => { this.mobileInput.jump = true; });
    jumpBtn.on('pointerup', () => { this.mobileInput.jump = false; });
    jumpBtn.on('pointerout', () => { this.mobileInput.jump = false; });

    // Shoot button (only visible with rapid fire)
    const shootBtn = this.add.sprite(CANVAS_WIDTH - padding - 130, btnY, 'mobile_shoot')
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive()
      .setAlpha(0.5)
      .setVisible(false);

    shootBtn.on('pointerdown', () => { this.mobileInput.shoot = true; });
    shootBtn.on('pointerup', () => { this.mobileInput.shoot = false; });
    shootBtn.on('pointerout', () => { this.mobileInput.shoot = false; });

    this.mobileControls = [leftBtn, rightBtn, jumpBtn, shootBtn];
  }

  private setupCollisions(): void {
    // Player vs platforms
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.movingPlatforms);

    // Enemies vs platforms - only for ground-based enemies (not flying/rotating)
    this.physics.add.collider(
      this.enemies,
      this.platforms,
      undefined,
      (enemy) => {
        // Only collide if enemy is NOT flying
        const enemySprite = enemy as Phaser.Physics.Arcade.Sprite;
        return !enemySprite.getData('isFlying');
      },
      this
    );

    // Player vs enemies
    this.physics.add.overlap(
      this.player,
      this.enemies,
      this.handlePlayerEnemyCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs hazards
    this.physics.add.overlap(
      this.player,
      this.hazards,
      this.handlePlayerHazardCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs collectibles
    this.physics.add.overlap(
      this.player,
      this.collectibles,
      this.handlePlayerCollectibleCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs powerups
    this.physics.add.overlap(
      this.player,
      this.powerups,
      this.handlePlayerPowerUpCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs checkpoints
    this.physics.add.overlap(
      this.player,
      this.checkpoints,
      this.handlePlayerCheckpointCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs exit
    this.physics.add.overlap(
      this.player,
      this.exitZone,
      this.handlePlayerExitCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player vs projectiles (enemy)
    this.physics.add.overlap(
      this.player,
      this.projectiles,
      this.handlePlayerProjectileCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player projectiles vs enemies
    this.physics.add.overlap(
      this.projectiles,
      this.enemies,
      this.handleProjectileEnemyCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
  }

  private updatePlayer(delta: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const currentVelocityY = body.velocity.y;
    this.isGrounded = body.blocked.down || body.touching.down;

    // === Coyote Time ===
    // Start coyote timer when leaving ground
    if (this.wasGrounded && !this.isGrounded) {
      this.coyoteTimer = PHYSICS_CONFIG.coyoteTime;
    }
    if (this.coyoteTimer > 0) {
      this.coyoteTimer -= delta;
    }

    // === Jump Buffer ===
    // Buffer jump input for responsive controls
    if (this.input_state.jumpPressed) {
      this.jumpBufferTimer = PHYSICS_CONFIG.jumpBuffer;
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= delta;
    }

    // === Landing Detection ===
    if (this.isGrounded && !this.wasGrounded) {
      // Just landed
      if (this.lastVelocityY > 200) {
        this.createLandingParticles(this.lastVelocityY);
        this.playSound(AUDIO_CONFIG.sounds.land);
      }
      // Reset jump count on landing
      this.jumpCount = 0;
      this.isJumping = false;
    }

    // Calculate speed (with power-up and fear zone modifiers)
    let speed = PHYSICS_CONFIG.runSpeed;
    if (this.gameState.activePowerUp === 'speed_boost') {
      speed *= POWERUP_CONFIG.speedBoost.multiplier;
    }
    // Fear zone check
    const inFearZone = this.checkPlayerInFearZone();
    if (inFearZone) {
      speed *= 0.7; // 30% slow
    }

    // Horizontal movement
    if (this.input_state.left) {
      body.setVelocityX(-speed);
      this.playerFacing = 'left';
      this.player.setFlipX(true);
    } else if (this.input_state.right) {
      body.setVelocityX(speed);
      this.playerFacing = 'right';
      this.player.setFlipX(false);
    } else {
      // Deceleration
      if (Math.abs(body.velocity.x) > 10) {
        body.setVelocityX(body.velocity.x * 0.85);
      } else {
        body.setVelocityX(0);
      }
    }

    // Air control - reduce multiplier effect (was causing deceleration issues)
    // Only apply slight reduction, not every frame multiplication
    if (!this.isGrounded && Math.abs(body.velocity.x) > PHYSICS_CONFIG.runSpeed) {
      body.velocity.x = Math.sign(body.velocity.x) * PHYSICS_CONFIG.runSpeed * PHYSICS_CONFIG.airControlFactor;
    }

    // === Jump Logic with Double Jump ===
    const canGroundJump = this.isGrounded || this.coyoteTimer > 0;
    const canDoubleJump = !canGroundJump && this.jumpCount < PHYSICS_CONFIG.maxDoubleJumps + 1;
    const wantsToJump = this.jumpBufferTimer > 0 || this.input_state.jumpPressed;

    if (wantsToJump) {
      if (canGroundJump && this.jumpCount === 0) {
        // First jump (ground or coyote)
        body.setVelocityY(PHYSICS_CONFIG.jumpVelocity);
        this.isJumping = true;
        this.jumpHoldTime = 0;
        this.jumpCount = 1;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.createJumpParticles();
        this.playSound(AUDIO_CONFIG.sounds.jump);
      } else if (canDoubleJump && this.input_state.jumpPressed) {
        // Double jump - only on fresh press, not buffer
        body.setVelocityY(PHYSICS_CONFIG.doubleJumpVelocity);
        this.jumpCount++;
        this.isJumping = true;
        this.jumpHoldTime = 0;
        this.createDoubleJumpParticles();
        this.playSound(AUDIO_CONFIG.sounds.jump);
      }
    }

    // Variable jump height (hold for higher) - only for first jump
    if (this.input_state.jump && this.isJumping && this.jumpCount === 1 && body.velocity.y < 0) {
      this.jumpHoldTime += delta;
      if (this.jumpHoldTime < PHYSICS_CONFIG.maxJumpTime) {
        body.velocity.y += PHYSICS_CONFIG.jumpHoldBonus;
      }
    }

    // Update tracking for next frame
    this.wasGrounded = this.isGrounded;
    this.lastVelocityY = currentVelocityY;

    // Shooting (rapid fire power-up)
    if (this.gameState.canShoot && this.input_state.shoot) {
      const now = this.time.now;
      if (now - this.gameState.lastShotTime >= POWERUP_CONFIG.rapidFire.fireRate) {
        this.playerShoot();
        this.gameState.lastShotTime = now;
      }
    }

    // Animation
    this.updatePlayerAnimation();

    // Check death (fell out of world)
    if (this.player.y > CANVAS_HEIGHT + 50) {
      this.playerDie();
    }
  }

  private checkPlayerInFearZone(): boolean {
    let inZone = false;
    this.hazards.getChildren().forEach((obj) => {
      const hazard = obj as Phaser.Physics.Arcade.Sprite;
      if (hazard.getData('type') === 'fear_zone') {
        const bounds = hazard.getBounds();
        if (bounds.contains(this.player.x, this.player.y)) {
          inZone = true;
        }
      }
    });
    return inZone;
  }

  private updatePlayerAnimation(): void {
    if (this.gameState.isInvincible) {
      // Flashing effect
      this.player.setAlpha(Math.sin(this.time.now / 50) > 0 ? 1 : 0.3);
    } else {
      this.player.setAlpha(1);
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (!this.isGrounded) {
      if (body.velocity.y < 0) {
        this.player.anims.play('player_jump', true);
      } else {
        this.player.anims.play('player_fall', true);
      }
    } else if (Math.abs(body.velocity.x) > 10) {
      this.player.anims.play('player_run', true);
    } else {
      this.player.anims.play('player_idle', true);
    }
  }

  private playerShoot(): void {
    const dir = this.playerFacing === 'right' ? 1 : -1;
    const projectile = this.projectiles.create(
      this.player.x + dir * 20,
      this.player.y,
      'projectile_player'
    ) as Phaser.Physics.Arcade.Sprite;

    projectile.setData('owner', 'player');
    projectile.setVelocityX(dir * POWERUP_CONFIG.rapidFire.projectileSpeed);
    if (projectile.body) (projectile.body as Phaser.Physics.Arcade.Body).allowGravity = false;

    // Destroy after 2 seconds
    this.time.delayedCall(2000, () => {
      if (projectile.active) projectile.destroy();
    });
  }

  private handlePlayerEnemyCollision(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    enemy: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const playerSprite = player as Phaser.Physics.Arcade.Sprite;
    const enemySprite = enemy as Phaser.Physics.Arcade.Sprite;

    if (!enemySprite.active) return;

    const canBeStomped = enemySprite.getData('canBeStomped');
    const playerBody = playerSprite.body as Phaser.Physics.Arcade.Body;
    const enemyBody = enemySprite.body as Phaser.Physics.Arcade.Body;

    // Stomp detection: player is falling AND player's bottom is near enemy's top
    // Player must be descending and approaching from above
    const playerCenterY = playerBody.center.y;
    const enemyCenterY = enemyBody.center.y;
    const playerFalling = playerBody.velocity.y > 50; // Must be falling with some speed
    const playerAbove = playerCenterY < enemyCenterY; // Player's center is above enemy's center

    const isStomping = playerFalling && playerAbove && canBeStomped;

    if (isStomping) {
      // Stomp enemy
      this.defeatEnemy(enemySprite);
      playerBody.setVelocityY(PHYSICS_CONFIG.stompBounce);
    } else {
      // Damage player - side collision or hitting unstompable enemy
      this.damagePlayer();
    }
  }

  private defeatEnemy(enemy: Phaser.Physics.Arcade.Sprite): void {
    const points = enemy.getData('points') as number || SCORE_CONFIG.enemyStompPoints;

    // Increment stomp streak for consecutive enemy kills
    this.gameState.stompStreak++;

    this.addScore(points, 'enemy');

    // Death effect
    this.createDeathParticles(enemy.x, enemy.y);
    this.playSound(AUDIO_CONFIG.sounds.enemyDefeat);

    // Show streak text for multi-stomps
    if (this.gameState.stompStreak > 1) {
      this.showStreakText(enemy.x, enemy.y, this.gameState.stompStreak);
    }

    enemy.destroy();
  }

  private showStreakText(x: number, y: number, streak: number): void {
    const text = this.add.text(x, y - 30, `${streak}x STOMP!`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: '#f97316',
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    this.tweens.add({
      targets: text,
      y: y - 60,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private handlePlayerHazardCollision(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    hazard: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const hazardObj = hazard as Phaser.Physics.Arcade.Sprite | Phaser.GameObjects.Zone;
    const type = hazardObj.getData('type');

    // Check if hazard is active (for blinking ones)
    if (type === 'cursor_barrier') {
      const isActive = hazardObj.getData('active');
      if (!isActive) return;
    }

    switch (type) {
      case 'pit':
        this.playerDie();
        break;
      case 'cursor_barrier':
      case 'pendulum':
        this.damagePlayer();
        break;
      case 'conveyor_belt':
        // Push player
        const pushDir = hazardObj.getData('pushDirection') === 'left' ? -1 : 1;
        const pushForce = hazardObj.getData('pushForce') as number;
        (this.player.body as Phaser.Physics.Arcade.Body).velocity.x += pushDir * pushForce * 0.1;
        break;
      // Fear zone and doubt fog are handled elsewhere (visual effects)
    }
  }

  private handlePlayerCollectibleCollision(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    collectible: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const collectibleSprite = collectible as Phaser.Physics.Arcade.Sprite;
    if (!collectibleSprite.active) return;

    const type = collectibleSprite.getData('type');

    if (type === 'ai_token') {
      this.gameState.tokensCollected++;
      this.addScore(SCORE_CONFIG.tokenPoints, 'token');
      this.playSound(AUDIO_CONFIG.sounds.tokenCollect);
    } else if (type === 'health_heart') {
      if (this.gameState.lives < PLAYER_CONFIG.maxHealth) {
        this.gameState.lives++;
        this.playSound(AUDIO_CONFIG.sounds.heartCollect);
        this.events.emit('healthChanged', { health: this.gameState.lives, maxHealth: PLAYER_CONFIG.maxHealth });
      } else {
        return; // Don't collect if at max health
      }
    }

    // Collection effect
    this.createCollectionParticles(collectibleSprite.x, collectibleSprite.y);
    collectibleSprite.destroy();
  }

  private handlePlayerPowerUpCollision(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    powerup: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const powerupSprite = powerup as Phaser.Physics.Arcade.Sprite;
    if (!powerupSprite.active) return;

    const type = powerupSprite.getData('type') as PowerUpType;
    this.activatePowerUp(type);

    this.createCollectionParticles(powerupSprite.x, powerupSprite.y);
    this.playSound(AUDIO_CONFIG.sounds.powerUpCollect);
    powerupSprite.destroy();
  }

  private activatePowerUp(type: PowerUpType): void {
    // Deactivate previous
    this.deactivatePowerUp();

    this.gameState.activePowerUp = type;

    switch (type) {
      case 'speed_boost':
        this.gameState.powerUpRemaining = POWERUP_CONFIG.speedBoost.duration;
        break;
      case 'slow_time':
        this.gameState.powerUpRemaining = POWERUP_CONFIG.slowTime.duration;
        this.gameState.slowTimeActive = true;
        break;
      case 'shield':
        this.gameState.powerUpRemaining = POWERUP_CONFIG.shield.duration;
        this.gameState.isInvincible = true;
        break;
      case 'rapid_fire':
        this.gameState.powerUpRemaining = POWERUP_CONFIG.rapidFire.duration;
        this.gameState.canShoot = true;
        // Show shoot button on mobile
        if (this.isMobile && this.mobileControls[3]) {
          this.mobileControls[3].setVisible(true);
        }
        break;
    }

    this.events.emit('powerUpActivated', { type, duration: this.gameState.powerUpRemaining });
  }

  private deactivatePowerUp(): void {
    if (!this.gameState.activePowerUp) return;

    const type = this.gameState.activePowerUp;

    switch (type) {
      case 'slow_time':
        this.gameState.slowTimeActive = false;
        break;
      case 'shield':
        this.gameState.isInvincible = false;
        break;
      case 'rapid_fire':
        this.gameState.canShoot = false;
        if (this.isMobile && this.mobileControls[3]) {
          this.mobileControls[3].setVisible(false);
        }
        break;
    }

    this.gameState.activePowerUp = null;
    this.gameState.powerUpRemaining = 0;
    this.events.emit('powerUpExpired');
  }

  private updatePowerUp(delta: number): void {
    if (this.gameState.activePowerUp && this.gameState.powerUpRemaining > 0) {
      this.gameState.powerUpRemaining -= delta;

      if (this.gameState.powerUpRemaining <= 0) {
        this.deactivatePowerUp();
      } else {
        this.events.emit('powerUpTick', { remaining: this.gameState.powerUpRemaining });
      }
    }
  }

  private handlePlayerCheckpointCollision(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    checkpoint: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const cpSprite = checkpoint as Phaser.Physics.Arcade.Sprite;
    if (cpSprite.getData('activated')) return;

    const cpId = cpSprite.getData('id') as string;

    cpSprite.setData('activated', true);
    cpSprite.setTexture('checkpoint_active');

    this.gameState.lastCheckpointId = cpId;
    this.gameState.lastCheckpointX = cpSprite.x;
    this.gameState.lastCheckpointY = cpSprite.y - 32;

    // Note: Checkpoints save position only, not health
    // Health is restored on respawn after death

    this.playSound(AUDIO_CONFIG.sounds.checkpoint);

    // Visual feedback
    this.cameras.main.flash(100, 247, 147, 26, true);

    this.events.emit('checkpointActivated', { id: cpId, x: cpSprite.x, y: cpSprite.y });
  }

  private handlePlayerExitCollision(): void {
    if (this.gameState.phase !== 'playing') return;

    // Check if boss level
    if (this.levelConfig.boss && !this.boss.active) {
      this.startBossFight();
    } else if (!this.levelConfig.boss) {
      this.completeLevel();
    }
  }

  private handlePlayerProjectileCollision(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    projectile: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const projSprite = projectile as Phaser.Physics.Arcade.Sprite;
    const owner = projSprite.getData('owner');

    if (owner === 'enemy' || owner === 'boss') {
      this.damagePlayer();
      projSprite.destroy();
    }
  }

  private handleProjectileEnemyCollision(
    projectile: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    enemy: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const projSprite = projectile as Phaser.Physics.Arcade.Sprite;
    const enemySprite = enemy as Phaser.Physics.Arcade.Sprite;

    const owner = projSprite.getData('owner');

    if (owner === 'player') {
      this.defeatEnemy(enemySprite);
      projSprite.destroy();
    }
  }

  private damagePlayer(): void {
    if (this.gameState.isInvincible) return;

    this.gameState.lives--;
    this.gameState.isInvincible = true;
    this.gameState.invincibilityTimer = TIMING_CONFIG.invincibilityDuration;

    // Knockback
    const knockDir = this.playerFacing === 'right' ? -1 : 1;
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(knockDir * 150, -200);

    this.playSound(AUDIO_CONFIG.sounds.hurt);

    // Screen shake
    if (VISUAL_CONFIG.screenShakeEnabled) {
      this.cameras.main.shake(VISUAL_CONFIG.damageShakeDuration, VISUAL_CONFIG.damageShakeIntensity);
    }

    this.events.emit('healthChanged', { health: this.gameState.lives, maxHealth: PLAYER_CONFIG.maxHealth });

    if (this.gameState.lives <= 0) {
      this.playerDie();
    }
  }

  private updateInvincibility(delta: number): void {
    if (this.gameState.isInvincible && this.gameState.activePowerUp !== 'shield') {
      this.gameState.invincibilityTimer -= delta;

      // Flash the player while invincible
      const flashRate = TIMING_CONFIG.invincibilityFlashRate;
      const shouldBeVisible = Math.floor(this.gameState.invincibilityTimer / flashRate) % 2 === 0;
      this.player.setAlpha(shouldBeVisible ? 1 : 0.3);

      if (this.gameState.invincibilityTimer <= 0) {
        this.gameState.isInvincible = false;
        this.player.setAlpha(1);
      }
    }
  }

  private playerDie(): void {
    // Prevent multiple death calls (e.g., while falling)
    if (this.gameState.phase === 'dying' || this.gameState.phase === 'game_over') {
      return;
    }
    this.gameState.phase = 'dying';

    this.playSound(AUDIO_CONFIG.sounds.death);

    // During boss fight, respawn in the arena
    if (this.boss?.active) {
      this.respawnInBossArena();
      this.gameState.phase = 'boss_fight';
      return;
    }

    // Check for game over (no checkpoints and out of lives)
    if (this.gameState.lastCheckpointId === null) {
      this.gameOver();
    } else {
      // Respawn at checkpoint
      this.respawnPlayer();
      this.gameState.phase = 'playing';
    }
  }

  private respawnPlayer(): void {
    this.player.setPosition(this.gameState.lastCheckpointX, this.gameState.lastCheckpointY);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);

    this.gameState.lives = PLAYER_CONFIG.maxHealth;
    this.gameState.isInvincible = true;
    this.gameState.invincibilityTimer = TIMING_CONFIG.invincibilityDuration;

    this.events.emit('healthChanged', { health: this.gameState.lives, maxHealth: PLAYER_CONFIG.maxHealth });
  }

  private respawnInBossArena(): void {
    // Respawn at the left side of the boss arena
    const bossConfig = this.levelConfig.boss!;
    this.player.setPosition(bossConfig.arenaMinX + 100, 350);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);

    this.gameState.lives = PLAYER_CONFIG.maxHealth;
    this.gameState.isInvincible = true;
    this.gameState.invincibilityTimer = TIMING_CONFIG.invincibilityDuration * 2; // Extra invincibility

    this.events.emit('healthChanged', { health: this.gameState.lives, maxHealth: PLAYER_CONFIG.maxHealth });
  }

  private startBossFight(): void {
    this.gameState.phase = 'boss_fight';
    this.boss.active = true;

    const bossConfig = this.levelConfig.boss!;

    // Create boss sprite
    this.boss.sprite = this.physics.add.sprite(bossConfig.spawnX, bossConfig.spawnY, 'fud_idle');
    this.boss.sprite.setScale(PLAYER_CONFIG.spriteScale * 3); // 3x size
    this.boss.sprite.setData('type', 'giant_fud');
    this.boss.sprite.setDepth(10);

    // Boss physics - needs to collide with ground but not fall through
    const bossBody = this.boss.sprite.body as Phaser.Physics.Arcade.Body;
    bossBody.setAllowGravity(true);
    bossBody.setCollideWorldBounds(true);

    // Tighter hitbox for boss
    const bossHitboxWidth = this.boss.sprite.width * 0.6;
    const bossHitboxHeight = this.boss.sprite.height * 0.7;
    bossBody.setSize(bossHitboxWidth, bossHitboxHeight);
    bossBody.setOffset(
      (this.boss.sprite.width - bossHitboxWidth) / 2,
      (this.boss.sprite.height - bossHitboxHeight) / 2
    );

    // Boss collides with platforms
    this.physics.add.collider(this.boss.sprite, this.platforms);

    // Boss collision
    this.physics.add.overlap(
      this.player,
      this.boss.sprite,
      this.handlePlayerBossCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Player projectiles vs boss
    this.physics.add.overlap(
      this.projectiles,
      this.boss.sprite,
      this.handleProjectileBossCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Lock camera to boss arena
    this.cameras.main.setBounds(bossConfig.arenaMinX, 0, bossConfig.arenaMaxX - bossConfig.arenaMinX, CANVAS_HEIGHT);

    // Boss intro
    this.boss.state = 'intro';
    this.boss.stateTimer = 0;

    this.playSound(AUDIO_CONFIG.sounds.bossIntro);
    this.events.emit('bossStart', { health: this.boss.health, maxHealth: this.boss.maxHealth });
  }

  private updateBoss(delta: number): void {
    if (!this.boss.sprite) return;

    this.boss.stateTimer += delta;
    const bossBody = this.boss.sprite.body as Phaser.Physics.Arcade.Body;

    switch (this.boss.state) {
      case 'intro':
        if (this.boss.stateTimer >= 1500) { // Shorter intro
          this.boss.state = 'idle';
          this.boss.stateTimer = 0;
        }
        break;

      case 'idle':
        // Move toward player while idle
        const dx = this.player.x - this.boss.sprite.x;
        if (Math.abs(dx) > 80) {
          bossBody.setVelocityX(Math.sign(dx) * 100); // Chase player slowly
        } else {
          bossBody.setVelocityX(0);
        }

        // Attack more frequently (every 1 second instead of 2)
        if (this.boss.stateTimer >= 1000) {
          const attacks = ['projectile', 'ground_pound', 'projectile']; // More projectiles
          const attack = Phaser.Math.RND.pick(attacks);
          this.boss.state = attack as BossState;
          this.boss.stateTimer = 0;
        }
        break;

      case 'projectile':
        this.executeBossProjectileAttack();
        this.boss.state = 'idle';
        this.boss.stateTimer = 0;
        break;

      case 'ground_pound':
        this.executeBossGroundPound(delta);
        break;

      case 'stunned':
        bossBody.setVelocityX(0); // Stop moving when stunned
        if (this.boss.stateTimer >= BOSS_CONFIG.stunTime) {
          this.boss.state = 'idle';
          this.boss.stateTimer = 0;
          this.boss.isVulnerable = true;
        }
        break;

      case 'defeated':
        // Victory!
        break;
    }

    // Face player
    if (this.boss.state !== 'defeated') {
      this.boss.sprite.setFlipX(this.player.x < this.boss.sprite.x);
    }
  }

  private executeBossProjectileAttack(): void {
    if (!this.boss.sprite) return;

    const count = BOSS_CONFIG.projectileCount;
    const speed = BOSS_CONFIG.projectileSpeed * (this.gameState.slowTimeActive ? 0.5 : 1);

    for (let i = 0; i < count; i++) {
      const angleOffset = (i - (count - 1) / 2) * 0.3;
      const dx = this.player.x - this.boss.sprite.x;
      const dy = this.player.y - this.boss.sprite.y;
      const angle = Math.atan2(dy, dx) + angleOffset;

      const projectile = this.projectiles.create(
        this.boss.sprite.x,
        this.boss.sprite.y,
        'projectile_boss'
      ) as Phaser.Physics.Arcade.Sprite;

      projectile.setData('owner', 'boss');
      projectile.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      if (projectile.body) (projectile.body as Phaser.Physics.Arcade.Body).allowGravity = false;

      this.time.delayedCall(4000, () => {
        if (projectile.active) projectile.destroy();
      });
    }
  }

  private executeBossGroundPound(_delta: number): void {
    if (!this.boss.sprite) return;

    const bossBody = this.boss.sprite.body as Phaser.Physics.Arcade.Body;
    const timer = this.boss.stateTimer;

    // Phase 0: Jump up (0-500ms) - only set velocity once at start
    if (timer < 500) {
      if (timer < 50) { // First frame only
        bossBody.setVelocityY(-400);
      }
    }
    // Phase 1: Fall down (500-1000ms) - only set velocity once
    else if (timer < 1000) {
      if (timer < 550) { // First frame of this phase
        bossBody.setVelocityY(600);
      }
    }
    // Phase 2: Impact (1000ms+) - trigger shockwave once then return to idle
    else {
      // Create shockwave and shake screen ONCE
      this.createBossShockwave();

      if (VISUAL_CONFIG.screenShakeEnabled) {
        this.cameras.main.shake(VISUAL_CONFIG.bossShakeDuration, VISUAL_CONFIG.bossShakeIntensity);
      }

      // Return to idle state immediately
      this.boss.state = 'idle';
      this.boss.stateTimer = 0;
    }
  }

  private createBossShockwave(): void {
    if (!this.boss.sprite) return;

    const shockwave = this.physics.add.sprite(this.boss.sprite.x, this.boss.sprite.y + 40, 'boss_shockwave');
    shockwave.setData('owner', 'boss');
    shockwave.body?.setAllowGravity(false);

    // Expand shockwave
    this.tweens.add({
      targets: shockwave,
      scaleX: 3,
      alpha: 0,
      duration: 800,
      onComplete: () => shockwave.destroy(),
    });

    // Collision with player
    this.physics.add.overlap(this.player, shockwave, () => {
      if (!this.isGrounded) return; // Can jump over
      this.damagePlayer();
    });
  }

  private handlePlayerBossCollision(): void {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const bossBody = this.boss.sprite?.body as Phaser.Physics.Arcade.Body;

    if (!bossBody) return;

    // Check stomp
    const isStomping = playerBody.velocity.y > 0 && playerBody.bottom < bossBody.top + 30;

    if (isStomping && this.boss.isVulnerable) {
      this.damageBoss();
      playerBody.setVelocityY(PHYSICS_CONFIG.stompBounce);
    } else {
      this.damagePlayer();
    }
  }

  private handleProjectileBossCollision(
    projectile: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ): void {
    const projSprite = projectile as Phaser.Physics.Arcade.Sprite;
    const owner = projSprite.getData('owner');

    if (owner === 'player' && this.boss.isVulnerable) {
      this.damageBoss();
      projSprite.destroy();
    }
  }

  private damageBoss(): void {
    this.boss.health--;
    this.boss.isVulnerable = false;
    this.boss.state = 'stunned';
    this.boss.stateTimer = 0;

    this.playSound(AUDIO_CONFIG.sounds.bossHit);

    // Flash boss
    if (this.boss.sprite) {
      this.boss.sprite.setTint(0xff6666);
      this.time.delayedCall(200, () => {
        this.boss.sprite?.clearTint();
      });
    }

    this.events.emit('bossDamaged', { health: this.boss.health, maxHealth: this.boss.maxHealth });

    if (this.boss.health <= 0) {
      this.defeatBoss();
    }
  }

  private defeatBoss(): void {
    this.boss.state = 'defeated';
    this.playSound(AUDIO_CONFIG.sounds.bossDefeat);

    // Defeat animation
    if (this.boss.sprite) {
      this.tweens.add({
        targets: this.boss.sprite,
        alpha: 0,
        scale: 0.5,
        duration: 1000,
        onComplete: () => {
          this.boss.sprite?.destroy();
          this.victory();
        },
      });

      // Explosion particles
      for (let i = 0; i < 20; i++) {
        this.time.delayedCall(i * 50, () => {
          if (this.boss.sprite) {
            this.createDeathParticles(
              this.boss.sprite.x + Phaser.Math.Between(-40, 40),
              this.boss.sprite.y + Phaser.Math.Between(-40, 40)
            );
          }
        });
      }
    }
  }

  private completeLevel(): void {
    this.gameState.phase = 'level_complete';

    // Stop music
    this.bgMusic?.stop();

    // Calculate bonuses
    const targetTime = this.levelConfig.targetTime * 1000;
    const timeBonus = Math.max(0, Math.floor((targetTime - this.gameState.elapsedTime) / 1000) * SCORE_CONFIG.timeBonus);
    const perfectBonus = this.gameState.tokensCollected === this.gameState.totalTokens ? SCORE_CONFIG.perfectCollectionBonus : 0;

    this.addScore(timeBonus, 'time_bonus');
    this.addScore(perfectBonus, 'collection_bonus');

    this.playSound(AUDIO_CONFIG.sounds.levelComplete);

    // Emit level complete event
    this.events.emit('levelComplete', {
      levelId: this.gameState.currentLevel,
      score: this.gameState.score,
      tokensCollected: this.gameState.tokensCollected,
      totalTokens: this.gameState.totalTokens,
      timeElapsed: this.gameState.elapsedTime,
      timeBonus,
      perfectBonus,
    });

    // Transition to next level or victory
    this.time.delayedCall(TIMING_CONFIG.levelTransitionDelay, () => {
      if (this.gameState.currentLevel < ALL_LEVELS.length) {
        this.scene.restart({ level: this.gameState.currentLevel + 1, eventHandlers: this.eventHandlers });
      } else {
        this.victory();
      }
    });
  }

  private victory(): void {
    this.gameState.phase = 'victory';

    // Final score bonuses
    const livesBonus = this.gameState.lives * SCORE_CONFIG.heartBonus;
    this.addScore(livesBonus, 'lives_bonus');

    this.bgMusic?.stop();
    this.playSound(AUDIO_CONFIG.sounds.victory);

    // Victory animation
    this.player.anims.stop();
    this.player.setTexture('hodl_idle');

    this.events.emit('victory', {
      finalScore: this.gameState.score,
      totalTime: this.gameState.elapsedTime,
      livesRemaining: this.gameState.lives,
    });

    if (this.eventHandlers.onVictory) {
      this.eventHandlers.onVictory({
        finalScore: this.gameState.score,
        totalTime: this.gameState.elapsedTime,
        livesRemaining: this.gameState.lives,
        totalTokensCollected: this.gameState.tokensCollected,
        isNewHighScore: false, // Determined by React
        isNewBestTime: false,
      });
    }
  }

  private gameOver(): void {
    this.gameState.phase = 'game_over';
    this.bgMusic?.stop();

    this.events.emit('gameOver', {
      levelReached: this.gameState.currentLevel,
      score: this.gameState.score,
      totalTime: this.gameState.elapsedTime,
    });

    if (this.eventHandlers.onGameOver) {
      this.eventHandlers.onGameOver({
        levelReached: this.gameState.currentLevel,
        score: this.gameState.score,
        totalTime: this.gameState.elapsedTime,
      });
    }
  }

  private startLevel(): void {
    this.gameState.phase = 'playing';
    this.gameState.levelStartTime = this.time.now;

    // Start music
    try {
      this.bgMusic = this.sound.add(this.levelConfig.musicKey, {
        loop: true,
        volume: AUDIO_CONFIG.defaultMusicVolume,
      });
      if (!this.gameState.isMuted) {
        this.bgMusic.play();
      }
    } catch (e) {
      console.warn('Could not start music:', e);
    }

    this.events.emit('levelStart', {
      levelId: this.gameState.currentLevel,
      levelName: this.levelConfig.name,
      totalTokens: this.gameState.totalTokens,
    });

    // Emit initial health state to sync UI
    this.events.emit('healthChanged', {
      health: this.gameState.lives,
      maxHealth: PLAYER_CONFIG.maxHealth,
    });
  }

  private addScore(points: number, reason: 'token' | 'enemy' | 'time_bonus' | 'collection_bonus' | 'lives_bonus'): void {
    // Apply combo multiplier for tokens and enemies
    let finalPoints = points;
    let comboMultiplier = 1;

    if (reason === 'token' || reason === 'enemy') {
      // Increment combo
      this.gameState.comboCount++;
      this.gameState.comboTimer = COMBO_CONFIG.comboWindow;

      // Calculate multiplier (capped)
      comboMultiplier = Math.min(this.gameState.comboCount, COMBO_CONFIG.comboMultiplierMax);
      finalPoints = points * comboMultiplier;

      // Emit combo event
      this.events.emit('comboUpdated', {
        count: this.gameState.comboCount,
        multiplier: comboMultiplier,
      });
    }

    // Add stomp streak bonus for enemy kills
    if (reason === 'enemy' && this.gameState.stompStreak > 0) {
      const streakBonus = Math.min(this.gameState.stompStreak, COMBO_CONFIG.stompStreakMax) * COMBO_CONFIG.stompStreakBonus;
      finalPoints += streakBonus;
    }

    this.gameState.score += finalPoints;
    this.events.emit('scoreChanged', { score: this.gameState.score, pointsAdded: finalPoints, reason, comboMultiplier });
  }

  private updateCombo(delta: number): void {
    if (this.gameState.comboTimer > 0) {
      this.gameState.comboTimer -= delta;

      if (this.gameState.comboTimer <= 0) {
        // Combo expired
        if (this.gameState.comboCount > 1) {
          this.events.emit('comboExpired', { finalCount: this.gameState.comboCount });
        }
        this.gameState.comboCount = 0;
        this.gameState.stompStreak = 0;
      }
    }
  }

  private createCollectionParticles(x: number, y: number): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.add.sprite(x, y, 'particle_orange');
      particle.setScale(0.8);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 30,
        y: y + Math.sin(angle) * 30,
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => particle.destroy(),
      });
    }
  }

  private createJumpParticles(): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    // Dust puff at feet
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI + (Math.random() - 0.5) * Math.PI * 0.8;
      const speed = 30 + Math.random() * 40;
      const particle = this.add.sprite(
        this.player.x + (Math.random() - 0.5) * 20,
        this.player.y + 20,
        'particle_white'
      );
      particle.setScale(0.3 + Math.random() * 0.3);
      particle.setAlpha(0.6);
      particle.setDepth(5);

      this.tweens.add({
        targets: particle,
        x: particle.x + Math.cos(angle) * speed,
        y: particle.y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0,
        duration: 250 + Math.random() * 100,
        onComplete: () => particle.destroy(),
      });
    }
  }

  private createDoubleJumpParticles(): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    // Radial burst - more dramatic than normal jump
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.add.sprite(this.player.x, this.player.y, 'particle_orange');
      particle.setScale(0.5);
      particle.setDepth(5);

      this.tweens.add({
        targets: particle,
        x: this.player.x + Math.cos(angle) * 35,
        y: this.player.y + Math.sin(angle) * 35,
        alpha: 0,
        scale: 0,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }

    // Brief orange flash
    this.cameras.main.flash(50, 247, 147, 26, true);
  }

  private createLandingParticles(impactStrength: number): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    // Scale particles based on fall distance
    const count = Math.min(10, Math.floor(impactStrength / 100) + 3);

    for (let i = 0; i < count; i++) {
      const angle = Math.PI + (Math.random() - 0.5) * Math.PI;
      const speed = 20 + Math.random() * 30 + impactStrength / 20;
      const particle = this.add.sprite(
        this.player.x + (Math.random() - 0.5) * 30,
        this.player.y + 18,
        'particle_white'
      );
      particle.setScale(0.4 + impactStrength / 1000);
      particle.setAlpha(0.7);
      particle.setDepth(5);

      this.tweens.add({
        targets: particle,
        x: particle.x + Math.cos(angle) * speed,
        y: particle.y + Math.sin(angle) * speed - 10,
        alpha: 0,
        scale: 0,
        duration: 300,
        onComplete: () => particle.destroy(),
      });
    }

    // Screen shake on heavy landing
    if (impactStrength > 300 && VISUAL_CONFIG.screenShakeEnabled) {
      this.cameras.main.shake(80, 0.003);
    }
  }

  private createDeathParticles(x: number, y: number): void {
    if (!VISUAL_CONFIG.particlesEnabled) return;

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.add.sprite(x, y, 'particle_purple');
      particle.setScale(0.6);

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

  private playSound(key: string): void {
    if (this.gameState.isMuted) return;
    try {
      this.sound.play(key, { volume: AUDIO_CONFIG.defaultSfxVolume });
    } catch (e) {
      // Sound not loaded
    }
  }

  // Public methods for React integration
  public pauseGame(): void {
    if (this.gameState.phase === 'playing' || this.gameState.phase === 'boss_fight') {
      this.gameState.phase = 'paused';
      this.physics.pause();
      this.bgMusic?.pause();
      this.eventHandlers.onShowPauseMenu?.();
    }
  }

  public resumeGame(): void {
    if (this.gameState.phase === 'paused') {
      this.gameState.phase = this.boss.active ? 'boss_fight' : 'playing';
      this.physics.resume();
      if (!this.gameState.isMuted) {
        this.bgMusic?.resume();
      }
    }
  }

  public restartGame(): void {
    this.bgMusic?.stop();
    this.scene.restart({ level: 1, eventHandlers: this.eventHandlers });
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
