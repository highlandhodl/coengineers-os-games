/**
 * MainScene
 * Core gameplay scene for Time Shooter - Hodl vs Time.
 * Implements Duck Hunt-style shooting mechanics with steampunk aesthetic.
 */

import Phaser from 'phaser';
import {
  CANVAS_CONFIG,
  CROSSHAIR_CONFIG,
  CLOCK_CONFIG,
  RULES_CONFIG,
  VISUAL_CONFIG,
  AUDIO_CONFIG,
  LEVEL_CONFIGS,
  THEME,
  type ClockType,
} from '../config';
import type {
  GamePhase,
  GameState,
  InputState,
  ClockEnemy,
  GameEventHandlers,
} from '../types';

export class MainScene extends Phaser.Scene {
  // Game state
  private gameState: GameState = {
    phase: 'ready',
    currentLevel: 1,
    clocksDestroyedThisLevel: 0,
    totalClocksDestroyed: 0,
    score: 0,
    highScore: 0,
    lives: RULES_CONFIG.initialLives,
    livesLostThisLevel: 0,
    gameTime: 0,
    levelStartTime: 0,
    lastSpawnTime: 0,
    activeClocks: [],
    clockIdCounter: 0,
    lastShotTime: 0,
    shotsFired: 0,
    shotsHit: 0,
    isMuted: false,
    musicVolume: AUDIO_CONFIG.defaultMusicVolume,
    sfxVolume: AUDIO_CONFIG.defaultSfxVolume,
    winner: null,
    finalLevel: 1,
  };

  // Input state
  private inputState: InputState = {
    pointerX: CANVAS_CONFIG.width / 2,
    pointerY: CANVAS_CONFIG.height / 2,
    isPointerDown: false,
    shootRequested: false,
    pauseRequested: false,
    inputMode: 'mouse',
    isTouchDevice: false,
    lastInputTime: 0,
  };

  // Visual objects
  private crosshair!: Phaser.GameObjects.Arc;
  private crosshairInner!: Phaser.GameObjects.Arc;
  private crosshairLines: Phaser.GameObjects.Line[] = [];
  private backgroundGears: Phaser.GameObjects.Arc[] = [];
  private clockObjects: Map<string, Phaser.GameObjects.Container> = new Map();
  private hodlSprite!: Phaser.GameObjects.Image;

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
    // Detect touch device
    this.inputState.isTouchDevice = this.sys.game.device.input.touch;

    // Set background
    this.cameras.main.setBackgroundColor(THEME.darkBg);

    // Create background decorations
    this.createBackgroundGears();

    // Create Hodl character (bottom left, watching the action)
    this.createHodlCharacter();

    // Create crosshair
    this.createCrosshair();

    // Setup input
    this.setupInput();

    // Start UI scene in parallel
    this.scene.launch('UIScene');

    // Start the game
    this.startGame();
  }

  private createHodlCharacter(): void {
    // Hodl positioned at bottom left, looking to the right
    this.hodlSprite = this.add.image(
      80,
      CANVAS_CONFIG.height - 60,
      'hodl_idle'
    );
    this.hodlSprite.setScale(0.6);
    this.hodlSprite.setFlipX(false); // Face right
    this.hodlSprite.setDepth(50); // Above background, below crosshair

    // Add a subtle idle animation (bobbing)
    this.tweens.add({
      targets: this.hodlSprite,
      y: CANVAS_CONFIG.height - 65,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createBackgroundGears(): void {
    if (!VISUAL_CONFIG.backgroundGears) return;

    const gearPositions = [
      { x: 100, y: 100, size: 60, speed: 0.1 },
      { x: CANVAS_CONFIG.width - 80, y: 150, size: 80, speed: -0.08 },
      { x: 150, y: CANVAS_CONFIG.height - 100, size: 50, speed: 0.12 },
      { x: CANVAS_CONFIG.width - 120, y: CANVAS_CONFIG.height - 80, size: 70, speed: -0.1 },
      { x: CANVAS_CONFIG.width / 2, y: CANVAS_CONFIG.height - 50, size: 40, speed: 0.15 },
    ];

    gearPositions.slice(0, VISUAL_CONFIG.gearCount).forEach((pos) => {
      // Create gear as a simple circle with spokes
      const gear = this.add.arc(pos.x, pos.y, pos.size, 0, 360, false, parseInt(THEME.gearColor.replace('#', ''), 16), 0.3);
      gear.setStrokeStyle(3, parseInt(THEME.gearColor.replace('#', ''), 16), 0.5);
      gear.setData('rotationSpeed', pos.speed);
      gear.setDepth(-1);
      this.backgroundGears.push(gear);

      // Add inner circle
      const inner = this.add.arc(pos.x, pos.y, pos.size * 0.3, 0, 360, false, parseInt(THEME.darkBg.replace('#', ''), 16));
      inner.setDepth(-1);
    });
  }

  private createCrosshair(): void {
    const x = CANVAS_CONFIG.width / 2;
    const y = CANVAS_CONFIG.height / 2;
    const size = CROSSHAIR_CONFIG.size / 2;

    // Outer ring
    this.crosshair = this.add.arc(x, y, size, 0, 360, false);
    this.crosshair.setStrokeStyle(3, parseInt(THEME.crosshair.replace('#', ''), 16));
    this.crosshair.setFillStyle(0x000000, 0);
    this.crosshair.setDepth(100);

    // Inner dot
    this.crosshairInner = this.add.arc(x, y, 4, 0, 360, false, parseInt(THEME.crosshair.replace('#', ''), 16));
    this.crosshairInner.setDepth(100);

    // Crosshair lines
    const lineLength = size + 10;
    const lineColor = parseInt(THEME.crosshair.replace('#', ''), 16);
    const lines = [
      this.add.line(x, y, 0, -size - 5, 0, -lineLength, lineColor), // Top
      this.add.line(x, y, 0, size + 5, 0, lineLength, lineColor),   // Bottom
      this.add.line(x, y, -size - 5, 0, -lineLength, 0, lineColor), // Left
      this.add.line(x, y, size + 5, 0, lineLength, 0, lineColor),   // Right
    ];
    lines.forEach(line => {
      line.setLineWidth(2);
      line.setDepth(100);
      this.crosshairLines.push(line);
    });

    // Hide crosshair on touch devices
    if (this.inputState.isTouchDevice) {
      this.setCrosshairVisible(false);
    }
  }

  private setCrosshairVisible(visible: boolean): void {
    this.crosshair.setVisible(visible);
    this.crosshairInner.setVisible(visible);
    this.crosshairLines.forEach(line => line.setVisible(visible));
  }

  private setupInput(): void {
    // Mouse/pointer movement
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.inputState.pointerX = pointer.x;
      this.inputState.pointerY = pointer.y;
      this.inputState.lastInputTime = Date.now();

      if (pointer.wasTouch) {
        this.inputState.inputMode = 'touch';
      } else {
        this.inputState.inputMode = 'mouse';
      }
    });

    // Click/tap to shoot
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.inputState.isPointerDown = true;
      this.inputState.pointerX = pointer.x;
      this.inputState.pointerY = pointer.y;

      if (pointer.wasTouch) {
        this.inputState.inputMode = 'touch';
      }

      // Try to shoot
      if (this.gameState.phase === 'playing') {
        this.tryShoot(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', () => {
      this.inputState.isPointerDown = false;
    });

    // Pause on ESC
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ESC', () => {
        if (this.gameState.phase === 'playing') {
          this.pauseGame();
        } else if (this.gameState.phase === 'paused') {
          this.resumeGame();
        }
      });
    }

    // Hide system cursor
    this.input.setDefaultCursor('none');
  }

  private startGame(): void {
    this.gameState.phase = 'playing';
    this.gameState.levelStartTime = this.time.now;
    this.gameState.lastSpawnTime = this.time.now;
    this.emitPhaseChange('playing');

    // Start background music
    if (!this.gameState.isMuted) {
      this.startBackgroundMusic();
    }
  }

  private startBackgroundMusic(): void {
    try {
      const musicKey = AUDIO_CONFIG.sounds.backgroundMusic;
      const existing = this.sound.get(musicKey);
      if (existing) {
        this.backgroundMusic = existing;
        this.backgroundMusic.play({ loop: true });
      } else {
        this.backgroundMusic = this.sound.add(musicKey, {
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
    // Update background gears rotation
    this.updateBackgroundGears();

    // Update crosshair position
    this.updateCrosshair();

    if (this.gameState.phase !== 'playing') {
      return;
    }

    this.gameState.gameTime += delta;

    // Update clock spawning
    this.updateSpawning(time);

    // Update all active clocks
    this.updateClocks(delta);

    // Check for clock escapes
    this.checkClockEscapes();

    // Check for level completion
    this.checkLevelCompletion();
  }

  private updateBackgroundGears(): void {
    this.backgroundGears.forEach(gear => {
      const speed = gear.getData('rotationSpeed') as number;
      gear.setAngle(gear.angle + speed);
    });
  }

  private updateCrosshair(): void {
    const x = this.inputState.pointerX;
    const y = this.inputState.pointerY;

    this.crosshair.setPosition(x, y);
    this.crosshairInner.setPosition(x, y);
    this.crosshairLines.forEach(line => line.setPosition(x, y));
  }

  private updateSpawning(time: number): void {
    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];
    const timeSinceLastSpawn = time - this.gameState.lastSpawnTime;

    if (timeSinceLastSpawn >= levelConfig.spawnInterval &&
        this.gameState.activeClocks.length < levelConfig.maxClocks) {
      this.spawnClock();
      this.gameState.lastSpawnTime = time;
    }
  }

  private spawnClock(): void {
    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];

    // Pick random clock type from enabled types
    const enabledTypes = levelConfig.enabledTypes;
    const clockType = enabledTypes[Math.floor(Math.random() * enabledTypes.length)];
    const typeConfig = CLOCK_CONFIG.types[clockType];

    // Determine spawn side
    const spawnFromLeft = levelConfig.bidirectional
      ? Math.random() < 0.5
      : this.gameState.clockIdCounter % 2 === 0;

    const direction: 'left' | 'right' = spawnFromLeft ? 'left' : 'right';

    // Calculate spawn position
    const x = spawnFromLeft ? -CLOCK_CONFIG.spawnMargin : CANVAS_CONFIG.width + CLOCK_CONFIG.spawnMargin;
    const y = Phaser.Math.Between(
      typeConfig.hitboxRadius + 50,
      CANVAS_CONFIG.height - typeConfig.hitboxRadius - 50
    );

    // Calculate speed
    const baseSpeed = CLOCK_CONFIG.speeds[levelConfig.baseSpeed];
    const speed = baseSpeed * typeConfig.speedMultiplier;

    // Determine if this clock has wave motion
    const hasWaveMotion = Math.random() < CLOCK_CONFIG.waveMotion.probability;
    const waveAmplitude = hasWaveMotion
      ? Phaser.Math.Between(CLOCK_CONFIG.waveMotion.amplitudeMin, CLOCK_CONFIG.waveMotion.amplitudeMax)
      : 0;
    const waveFrequency = hasWaveMotion
      ? Phaser.Math.FloatBetween(CLOCK_CONFIG.waveMotion.frequencyMin, CLOCK_CONFIG.waveMotion.frequencyMax)
      : 0;

    // Create clock enemy
    const clock: ClockEnemy = {
      id: `clock_${this.gameState.clockIdCounter++}`,
      type: clockType,
      x,
      y,
      velocityX: spawnFromLeft ? speed : -speed,
      velocityY: 0,
      baseY: y,
      direction,
      hitboxRadius: typeConfig.hitboxRadius,
      speed,
      hasWaveMotion,
      waveAmplitude,
      waveFrequency,
      wavePhase: Math.random() * Math.PI * 2,
      points: typeConfig.points,
      isActive: true,
      isDestroyed: false,
      sprite: typeConfig.sprite,
    };

    // Create visual representation
    this.createClockVisual(clock);

    this.gameState.activeClocks.push(clock);
  }

  private createClockVisual(clock: ClockEnemy): void {
    const container = this.add.container(clock.x, clock.y);

    // Clock body (circle)
    const bodyColor = this.getClockColor(clock.type);
    const body = this.add.arc(0, 0, clock.hitboxRadius, 0, 360, false, bodyColor);
    body.setStrokeStyle(3, parseInt(THEME.clockBase.replace('#', ''), 16));
    container.add(body);

    // Clock face (inner circle)
    const faceRadius = clock.hitboxRadius * 0.7;
    const face = this.add.arc(0, 0, faceRadius, 0, 360, false, parseInt(THEME.clockFace.replace('#', ''), 16));
    container.add(face);

    // Clock hands
    const hourHand = this.add.line(0, 0, 0, 0, 0, -faceRadius * 0.4, parseInt(THEME.clockBase.replace('#', ''), 16));
    hourHand.setLineWidth(3);
    hourHand.setAngle(Math.random() * 360);
    container.add(hourHand);

    const minuteHand = this.add.line(0, 0, 0, 0, 0, -faceRadius * 0.6, parseInt(THEME.clockBase.replace('#', ''), 16));
    minuteHand.setLineWidth(2);
    minuteHand.setAngle(Math.random() * 360);
    container.add(minuteHand);

    // Center dot
    const center = this.add.arc(0, 0, 3, 0, 360, false, parseInt(THEME.clockBase.replace('#', ''), 16));
    container.add(center);

    // Store the container
    container.setData('clockId', clock.id);
    container.setData('hourHand', hourHand);
    container.setData('minuteHand', minuteHand);
    this.clockObjects.set(clock.id, container);
  }

  private getClockColor(type: ClockType): number {
    switch (type) {
      case 'standard':
        return 0xCD7F32; // Bronze
      case 'fast':
        return 0xC0C0C0; // Silver
      case 'large':
        return 0xFFD700; // Gold
      default:
        return 0xCD7F32;
    }
  }

  private updateClocks(delta: number): void {
    this.gameState.activeClocks.forEach(clock => {
      if (!clock.isActive || clock.isDestroyed) return;

      // Update position
      clock.x += clock.velocityX * (delta / 16.67);

      // Update wave motion
      if (clock.hasWaveMotion) {
        clock.wavePhase += clock.waveFrequency * delta;
        clock.y = clock.baseY + Math.sin(clock.wavePhase) * clock.waveAmplitude;
      }

      // Update visual
      const container = this.clockObjects.get(clock.id);
      if (container) {
        container.setPosition(clock.x, clock.y);

        // Animate clock hands
        const hourHand = container.getData('hourHand') as Phaser.GameObjects.Line;
        const minuteHand = container.getData('minuteHand') as Phaser.GameObjects.Line;
        if (hourHand) hourHand.setAngle(hourHand.angle + 0.5);
        if (minuteHand) minuteHand.setAngle(minuteHand.angle + 2);
      }
    });
  }

  private checkClockEscapes(): void {
    const clocksToRemove: string[] = [];

    this.gameState.activeClocks.forEach(clock => {
      if (!clock.isActive || clock.isDestroyed) return;

      const escaped = clock.direction === 'left'
        ? clock.x > CANVAS_CONFIG.width + clock.hitboxRadius
        : clock.x < -clock.hitboxRadius;

      if (escaped) {
        this.handleClockEscape(clock);
        clocksToRemove.push(clock.id);
      }
    });

    // Remove escaped clocks
    clocksToRemove.forEach(id => {
      this.removeClock(id);
    });
  }

  private handleClockEscape(clock: ClockEnemy): void {
    const previousLives = this.gameState.lives;
    this.gameState.lives--;
    this.gameState.livesLostThisLevel++;

    // Screen flash
    if (VISUAL_CONFIG.screenFlash) {
      this.cameras.main.flash(VISUAL_CONFIG.flashDuration, 255, 0, 0, false);
    }

    // Play sound
    this.playSound(AUDIO_CONFIG.sounds.lifeLost);

    const livesPayload = {
      lives: this.gameState.lives,
      previousLives,
      reason: 'clock_escaped' as const,
    };

    // Emit Phaser event for UIScene
    this.events.emit('livesChanged', livesPayload);

    // Emit React event
    if (this.eventHandlers.onLivesChanged) {
      this.eventHandlers.onLivesChanged(livesPayload);
    }

    if (this.eventHandlers.onClockEscaped) {
      this.eventHandlers.onClockEscaped({
        clockType: clock.type,
        side: clock.direction === 'left' ? 'right' : 'left',
        livesRemaining: this.gameState.lives,
      });
    }

    // Check for game over
    if (this.gameState.lives <= 0) {
      this.endGame('time');
    }
  }

  private tryShoot(x: number, y: number): void {
    const now = Date.now();
    if (now - this.gameState.lastShotTime < CROSSHAIR_CONFIG.cooldown) {
      return;
    }

    this.gameState.lastShotTime = now;
    this.gameState.shotsFired++;

    // Animate crosshair
    if (VISUAL_CONFIG.crosshairAnimation) {
      this.tweens.add({
        targets: [this.crosshair, this.crosshairInner],
        scale: CROSSHAIR_CONFIG.shootScale,
        duration: CROSSHAIR_CONFIG.animationDuration,
        yoyo: true,
      });
    }

    // Play shoot sound
    this.playSound(AUDIO_CONFIG.sounds.shoot);

    // Check for hits
    let hitClock: ClockEnemy | null = null;

    for (const clock of this.gameState.activeClocks) {
      if (!clock.isActive || clock.isDestroyed) continue;

      const dist = Phaser.Math.Distance.Between(x, y, clock.x, clock.y);
      if (dist <= clock.hitboxRadius) {
        hitClock = clock;
        break;
      }
    }

    if (hitClock) {
      this.destroyClock(hitClock);
    } else {
      // Miss effect
      this.createMissEffect(x, y);
    }
  }

  private destroyClock(clock: ClockEnemy): void {
    clock.isDestroyed = true;
    clock.isActive = false;

    this.gameState.shotsHit++;
    this.gameState.clocksDestroyedThisLevel++;
    this.gameState.totalClocksDestroyed++;
    this.gameState.score += clock.points;

    // Create explosion effect
    this.createExplosion(clock.x, clock.y, clock.type);

    // Play sound
    this.playSound(AUDIO_CONFIG.sounds.clockHit);

    const clockDestroyedPayload = {
      clockType: clock.type,
      points: clock.points,
      x: clock.x,
      y: clock.y,
      totalDestroyed: this.gameState.clocksDestroyedThisLevel,
    };

    const scorePayload = {
      score: this.gameState.score,
      pointsAdded: clock.points,
      clockType: clock.type,
    };

    // Emit Phaser events for UIScene
    this.events.emit('clockDestroyed', clockDestroyedPayload);
    this.events.emit('scoreUpdated', scorePayload);

    // Emit React events
    if (this.eventHandlers.onClockDestroyed) {
      this.eventHandlers.onClockDestroyed(clockDestroyedPayload);
    }

    if (this.eventHandlers.onScoreUpdated) {
      this.eventHandlers.onScoreUpdated(scorePayload);
    }

    // Remove from scene
    this.removeClock(clock.id);
  }

  private removeClock(id: string): void {
    // Remove visual
    const container = this.clockObjects.get(id);
    if (container) {
      container.destroy();
      this.clockObjects.delete(id);
    }

    // Remove from active clocks
    this.gameState.activeClocks = this.gameState.activeClocks.filter(c => c.id !== id);
  }

  private createExplosion(x: number, y: number, clockType: ClockType): void {
    if (!VISUAL_CONFIG.particles) return;

    const colors = THEME.explosionColors;
    const particleCount = clockType === 'large' ? 15 : clockType === 'fast' ? 8 : 12;

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = Phaser.Math.Between(60, 120);
      const color = colors[Math.floor(Math.random() * colors.length)];

      const particle = this.add.arc(x, y, Phaser.Math.Between(3, 6), 0, 360, false, parseInt(color.replace('#', ''), 16));

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0,
        duration: VISUAL_CONFIG.particleLifetime,
        ease: 'Power2',
        onComplete: () => particle.destroy(),
      });
    }

    // Central flash
    const flash = this.add.arc(x, y, 30, 0, 360, false, 0xFFFFFF, 0.8);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 2,
      duration: 150,
      onComplete: () => flash.destroy(),
    });
  }

  private createMissEffect(x: number, y: number): void {
    // Small spark effect
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const particle = this.add.arc(x, y, 2, 0, 360, false, parseInt(THEME.crosshair.replace('#', ''), 16));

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

  private checkLevelCompletion(): void {
    const levelConfig = LEVEL_CONFIGS[this.gameState.currentLevel - 1];

    if (this.gameState.clocksDestroyedThisLevel >= levelConfig.clocksToComplete) {
      this.completeLevel();
    }
  }

  private completeLevel(): void {
    const accuracy = this.gameState.shotsFired > 0
      ? this.gameState.shotsHit / this.gameState.shotsFired
      : 0;

    const timeSpent = this.time.now - this.gameState.levelStartTime;

    if (this.eventHandlers.onLevelCompleted) {
      this.eventHandlers.onLevelCompleted({
        level: this.gameState.currentLevel,
        score: this.gameState.score,
        clocksDestroyed: this.gameState.clocksDestroyedThisLevel,
        accuracy,
        timeSpent,
      });
    }

    // Check for victory
    if (this.gameState.currentLevel >= RULES_CONFIG.totalLevels) {
      this.endGame('player');
    } else {
      // Advance to next level
      this.gameState.phase = 'level_complete';
      this.emitPhaseChange('level_complete');

      this.playSound(AUDIO_CONFIG.sounds.levelComplete);

      // Clear remaining clocks
      this.clearAllClocks();

      // Auto-advance after delay
      this.time.delayedCall(RULES_CONFIG.levelCompleteDelay, () => {
        this.advanceToNextLevel();
      });
    }
  }

  private advanceToNextLevel(): void {
    this.gameState.currentLevel++;
    this.gameState.clocksDestroyedThisLevel = 0;
    this.gameState.livesLostThisLevel = 0;
    this.gameState.levelStartTime = this.time.now;
    this.gameState.lastSpawnTime = this.time.now;
    this.gameState.phase = 'playing';

    const levelPayload = {
      level: this.gameState.currentLevel,
      previousLevel: this.gameState.currentLevel - 1,
    };

    // Emit Phaser event for UIScene
    this.events.emit('levelChanged', levelPayload);

    // Emit React event
    if (this.eventHandlers.onLevelChanged) {
      this.eventHandlers.onLevelChanged(levelPayload);
    }

    this.emitPhaseChange('playing');
  }

  private clearAllClocks(): void {
    this.gameState.activeClocks.forEach(clock => {
      const container = this.clockObjects.get(clock.id);
      if (container) container.destroy();
    });
    this.clockObjects.clear();
    this.gameState.activeClocks = [];
  }

  private endGame(winner: 'player' | 'time'): void {
    this.gameState.phase = winner === 'player' ? 'victory' : 'defeat';
    this.gameState.winner = winner;
    this.gameState.finalLevel = this.gameState.currentLevel;

    this.emitPhaseChange(this.gameState.phase);

    // Play appropriate sound
    if (winner === 'player') {
      this.playSound(AUDIO_CONFIG.sounds.gameWin);
    } else {
      this.playSound(AUDIO_CONFIG.sounds.gameLose);
    }

    // Stop background music
    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
    }

    // Clear remaining clocks
    this.clearAllClocks();

    // Emit game ended event
    if (this.eventHandlers.onGameEnded) {
      const accuracy = this.gameState.shotsFired > 0
        ? this.gameState.shotsHit / this.gameState.shotsFired
        : 0;

      this.eventHandlers.onGameEnded({
        winner,
        score: this.gameState.score,
        levelReached: this.gameState.finalLevel,
        totalClocksDestroyed: this.gameState.totalClocksDestroyed,
        accuracy,
        gameTime: this.gameState.gameTime,
        isNewHighScore: false,
        isNewBestLevel: false,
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

  private emitPhaseChange(phase: GamePhase): void {
    if (this.eventHandlers.onPhaseChanged) {
      this.eventHandlers.onPhaseChanged({ phase });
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
      clocksDestroyedThisLevel: 0,
      totalClocksDestroyed: 0,
      score: 0,
      highScore: this.gameState.highScore,
      lives: RULES_CONFIG.initialLives,
      livesLostThisLevel: 0,
      gameTime: 0,
      levelStartTime: 0,
      lastSpawnTime: 0,
      activeClocks: [],
      clockIdCounter: 0,
      lastShotTime: 0,
      shotsFired: 0,
      shotsHit: 0,
      isMuted: this.gameState.isMuted,
      musicVolume: this.gameState.musicVolume,
      sfxVolume: this.gameState.sfxVolume,
      winner: null,
      finalLevel: 1,
    };

    // Clear all clocks
    this.clearAllClocks();

    // Emit events
    if (this.eventHandlers.onLivesChanged) {
      this.eventHandlers.onLivesChanged({
        lives: RULES_CONFIG.initialLives,
        previousLives: 0,
        reason: 'game_start',
      });
    }

    if (this.eventHandlers.onLevelChanged) {
      this.eventHandlers.onLevelChanged({ level: 1 });
    }

    // Start the game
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

  public getGameState(): GameState {
    return this.gameState;
  }

  public setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }
}
