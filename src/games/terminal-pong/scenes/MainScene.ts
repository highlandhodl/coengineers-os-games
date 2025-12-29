/**
 * MainScene
 * Core gameplay scene for Terminal Pong - Hodl vs The Terminal.
 * Uses character sprites and brand colors from style guide.
 */

import Phaser from 'phaser';
import {
  CANVAS_CONFIG,
  PADDLE_CONFIG,
  BALL_CONFIG,
  AI_CONFIG,
  RULES_CONFIG,
  POWERUP_CONFIG,
  VISUAL_CONFIG,
  AUDIO_CONFIG,
  THEME,
} from '../config';
import type {
  GamePhase,
  GameState,
  AIState,
  PowerUpType,
  InputState,
  GameEventHandlers,
} from '../types';

export class MainScene extends Phaser.Scene {
  // Game objects - character sprites
  private hodlSprite!: Phaser.GameObjects.Image;
  private terminalSprite!: Phaser.GameObjects.Image;
  private ball!: Phaser.GameObjects.Arc;
  private ballGlow!: Phaser.GameObjects.Arc;
  private powerUpOrb: Phaser.GameObjects.Arc | null = null;
  private powerUpGlow: Phaser.GameObjects.Arc | null = null;
  private powerUpParticles: Phaser.GameObjects.Arc[] = [];
  private powerUpIcon: Phaser.GameObjects.Text | null = null;
  private ballTrail: Phaser.GameObjects.Arc[] = [];

  // Game state
  private gameState: GameState = {
    phase: 'ready',
    playerScore: 0,
    opponentScore: 0,
    gameTime: 0,
    lastPointTime: 0,
    activePowerUp: null,
    nextPowerUpSpawnTime: 0,
    currentPowerUp: null,
    rallyHits: 0,
    isMuted: false,
    musicVolume: AUDIO_CONFIG.defaultMusicVolume,
    sfxVolume: AUDIO_CONFIG.defaultSfxVolume,
    winner: null,
  };

  // Ball physics
  private ballVelocity = { x: 0, y: 0 };
  private ballSpeed = BALL_CONFIG.speedInitial;
  private ballSpeedMultiplier = 1;

  // Paddle positions (using sprite center)
  private hodlY = CANVAS_CONFIG.height / 2;
  private terminalY = CANVAS_CONFIG.height / 2;

  // AI state
  private aiState: AIState = {
    targetY: CANVAS_CONFIG.height / 2,
    lastPredictionTime: 0,
    reactionDelay: AI_CONFIG.reactionDelayMin,
    errorOffset: 0,
    difficultyLevel: 0.5,
    missChance: AI_CONFIG.missChance,
  };

  // Input state
  private inputState: InputState = {
    upPressed: false,
    downPressed: false,
    isTouching: false,
    touchY: 0,
    pausePressed: false,
    selectPressed: false,
    inputMode: 'keyboard',
    lastInputTime: 0,
  };

  // Keyboard controls
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key };

  // Event handlers (passed from React)
  private eventHandlers: GameEventHandlers = {};

  // Audio
  private backgroundMusic: Phaser.Sound.BaseSound | null = null;

  // Power-up effect state
  private playerPaddleSpeed = PADDLE_CONFIG.speed;
  private playerPaddleHeight = PADDLE_CONFIG.height;

  constructor() {
    super({ key: 'MainScene' });
  }

  init(data: { eventHandlers?: GameEventHandlers }): void {
    if (data.eventHandlers) {
      this.eventHandlers = data.eventHandlers;
    }
  }

  create(): void {
    // Set background with brand color
    this.cameras.main.setBackgroundColor(THEME.darkBg);

    // Create game objects
    this.createCharacters();
    this.createBall();

    // Setup input
    this.setupInput();

    // Start UI scene in parallel
    this.scene.launch('UIScene');

    // Set initial power-up spawn time
    this.scheduleNextPowerUp();

    // Start the game
    this.startGame();
  }

  private createCharacters(): void {
    // Hodl (player) on the left side - scaled down from 128x128
    this.hodlSprite = this.add.image(
      PADDLE_CONFIG.marginFromEdge + 40,
      CANVAS_CONFIG.height / 2,
      'hodl_idle'
    );
    this.hodlSprite.setScale(0.6); // Scale down from 128px
    this.hodlSprite.setFlipX(false); // Face right

    // Terminal (AI) on the right side - scaled
    this.terminalSprite = this.add.image(
      CANVAS_CONFIG.width - PADDLE_CONFIG.marginFromEdge - 40,
      CANVAS_CONFIG.height / 2,
      'terminal_idle'
    );
    this.terminalSprite.setScale(0.8); // Terminal sprites are 64x64
    this.terminalSprite.setFlipX(true); // Face left
  }

  private createBall(): void {
    const centerX = CANVAS_CONFIG.width / 2;
    const centerY = CANVAS_CONFIG.height / 2;

    // Ball glow effect with bitcoin orange
    if (VISUAL_CONFIG.ballTrail) {
      this.ballGlow = this.add.arc(
        centerX,
        centerY,
        BALL_CONFIG.diameter / 2 + 8,
        0,
        360,
        false,
        0xf7931a,
        0.3
      );
    }

    // Ball with bitcoin orange
    this.ball = this.add.arc(
      centerX,
      centerY,
      BALL_CONFIG.diameter / 2,
      0,
      360,
      false,
      0xf7931a
    );

    // Create ball trail
    if (VISUAL_CONFIG.ballTrail) {
      for (let i = 0; i < BALL_CONFIG.trailLength; i++) {
        const trail = this.add.arc(
          centerX,
          centerY,
          BALL_CONFIG.diameter / 2 - i,
          0,
          360,
          false,
          0xf7931a,
          0.5 - i * 0.1
        );
        this.ballTrail.push(trail);
      }
    }
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      };

      // Pause on ESC
      this.input.keyboard.on('keydown-ESC', () => {
        if (this.gameState.phase === 'playing') {
          this.pauseGame();
        } else if (this.gameState.phase === 'paused') {
          this.resumeGame();
        }
      });
    }

    // Touch controls
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x < CANVAS_CONFIG.width / 2) {
        this.inputState.isTouching = true;
        this.inputState.touchY = pointer.y;
        this.inputState.inputMode = 'touch';
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.inputState.isTouching && pointer.x < CANVAS_CONFIG.width / 2) {
        this.inputState.touchY = pointer.y;
      }
    });

    this.input.on('pointerup', () => {
      this.inputState.isTouching = false;
    });
  }

  private startGame(): void {
    this.gameState.phase = 'playing';
    this.serveBall('player');
    this.emitPhaseChange('playing');

    // Start background music
    if (!this.gameState.isMuted) {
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
  }

  private serveBall(towardPlayer: 'player' | 'opponent'): void {
    // Reset ball position
    this.ball.x = CANVAS_CONFIG.width / 2;
    this.ball.y = CANVAS_CONFIG.height / 2;

    // Random angle between -45 and 45 degrees
    const angle = (Math.random() * 90 - 45) * (Math.PI / 180);
    const direction = towardPlayer === 'player' ? -1 : 1;

    this.ballSpeed = BALL_CONFIG.speedInitial;
    this.ballVelocity = {
      x: Math.cos(angle) * this.ballSpeed * direction,
      y: Math.sin(angle) * this.ballSpeed,
    };

    this.gameState.rallyHits = 0;
  }

  update(time: number, delta: number): void {
    if (this.gameState.phase !== 'playing') {
      return;
    }

    this.gameState.gameTime += delta;

    // Update input
    this.updateInput();

    // Update Hodl (player)
    this.updateHodl(delta);

    // Update Terminal (AI)
    this.updateTerminal(time, delta);

    // Update ball
    this.updateBall();

    // Update power-ups
    this.updatePowerUps(time);

    // Check for power-up expiration
    this.checkPowerUpExpiration();
  }

  private updateInput(): void {
    if (this.cursors && this.wasd) {
      this.inputState.upPressed = this.cursors.up.isDown || this.wasd.W.isDown;
      this.inputState.downPressed = this.cursors.down.isDown || this.wasd.S.isDown;

      if (this.inputState.upPressed || this.inputState.downPressed) {
        this.inputState.inputMode = 'keyboard';
      }
    }
  }

  private updateHodl(delta: number): void {
    const speed = this.playerPaddleSpeed * (delta / 16.67);

    if (this.inputState.inputMode === 'touch' && this.inputState.isTouching) {
      const targetY = this.inputState.touchY;
      const diff = targetY - this.hodlY;
      const maxMove = speed * 2;

      if (Math.abs(diff) > 5) {
        this.hodlY += Math.sign(diff) * Math.min(Math.abs(diff), maxMove);
      }
    } else {
      if (this.inputState.upPressed) {
        this.hodlY -= speed;
      }
      if (this.inputState.downPressed) {
        this.hodlY += speed;
      }
    }

    // Clamp to bounds
    const halfHeight = this.playerPaddleHeight / 2;
    this.hodlY = Phaser.Math.Clamp(
      this.hodlY,
      halfHeight + 20,
      CANVAS_CONFIG.height - halfHeight - 20
    );

    // Update sprite position
    this.hodlSprite.y = this.hodlY;
  }

  private updateTerminal(time: number, delta: number): void {
    // Update prediction periodically
    if (time - this.aiState.lastPredictionTime > AI_CONFIG.predictionUpdateInterval) {
      this.updateAIPrediction();
      this.aiState.lastPredictionTime = time;
    }

    // Move toward target with reaction delay and speed cap
    const targetY = this.aiState.targetY + this.aiState.errorOffset;
    const diff = targetY - this.terminalY;
    const speed = Math.min(AI_CONFIG.speedCap, Math.abs(diff) * 0.1) * (delta / 16.67);

    if (Math.abs(diff) > 5) {
      this.terminalY += Math.sign(diff) * speed;
    }

    // Clamp to bounds
    const halfHeight = PADDLE_CONFIG.height / 2;
    this.terminalY = Phaser.Math.Clamp(
      this.terminalY,
      halfHeight + 20,
      CANVAS_CONFIG.height - halfHeight - 20
    );

    // Update sprite position
    this.terminalSprite.y = this.terminalY;
  }

  private updateAIPrediction(): void {
    if (this.ballVelocity.x <= 0) {
      this.aiState.targetY = CANVAS_CONFIG.height / 2;
      return;
    }

    const timeToReach = (this.terminalSprite.x - this.ball.x) / this.ballVelocity.x;
    let predictedY = this.ball.y + this.ballVelocity.y * timeToReach;

    while (predictedY < 0 || predictedY > CANVAS_CONFIG.height) {
      if (predictedY < 0) {
        predictedY = -predictedY;
      } else if (predictedY > CANVAS_CONFIG.height) {
        predictedY = 2 * CANVAS_CONFIG.height - predictedY;
      }
    }

    this.aiState.targetY = predictedY;

    this.aiState.errorOffset = (Math.random() - 0.5) * 2 *
      Phaser.Math.Linear(AI_CONFIG.errorMarginMax, AI_CONFIG.errorMarginMin, this.aiState.difficultyLevel);

    this.aiState.reactionDelay = Phaser.Math.Between(
      AI_CONFIG.reactionDelayMin,
      AI_CONFIG.reactionDelayMax
    );

    if (Math.random() < this.aiState.missChance) {
      this.aiState.errorOffset += (Math.random() > 0.5 ? 1 : -1) * PADDLE_CONFIG.height;
    }
  }

  private updateBall(): void {
    const effectiveVelocity = {
      x: this.ballVelocity.x * this.ballSpeedMultiplier,
      y: this.ballVelocity.y * this.ballSpeedMultiplier,
    };

    this.ball.x += effectiveVelocity.x;
    this.ball.y += effectiveVelocity.y;

    if (this.ballGlow) {
      this.ballGlow.x = this.ball.x;
      this.ballGlow.y = this.ball.y;
    }

    // Update trail
    for (let i = this.ballTrail.length - 1; i >= 0; i--) {
      if (i === 0) {
        this.ballTrail[i].x = this.ball.x;
        this.ballTrail[i].y = this.ball.y;
      } else {
        this.ballTrail[i].x = this.ballTrail[i - 1].x;
        this.ballTrail[i].y = this.ballTrail[i - 1].y;
      }
    }

    // Wall collisions (top/bottom)
    const radius = BALL_CONFIG.diameter / 2;
    if (this.ball.y - radius <= 0 || this.ball.y + radius >= CANVAS_CONFIG.height) {
      this.ballVelocity.y *= -1;
      this.ball.y = Phaser.Math.Clamp(this.ball.y, radius, CANVAS_CONFIG.height - radius);
      this.playSound(AUDIO_CONFIG.sounds.wallBounce);
    }

    // Character collisions
    this.checkHodlCollision();
    this.checkTerminalCollision();

    // Power-up collision
    if (this.powerUpOrb && this.gameState.currentPowerUp) {
      const dist = Phaser.Math.Distance.Between(
        this.ball.x,
        this.ball.y,
        this.powerUpOrb.x,
        this.powerUpOrb.y
      );
      if (dist < radius + POWERUP_CONFIG.radius) {
        this.collectPowerUp();
      }
    }

    // Scoring
    if (this.ball.x < 0) {
      this.score('opponent');
    } else if (this.ball.x > CANVAS_CONFIG.width) {
      this.score('player');
    }
  }

  private checkHodlCollision(): void {
    const ballRadius = BALL_CONFIG.diameter / 2;
    const hodlWidth = 40; // Approximate sprite collision width
    const hodlHeight = this.playerPaddleHeight;

    const hodlRight = this.hodlSprite.x + hodlWidth / 2;
    const hodlTop = this.hodlY - hodlHeight / 2;
    const hodlBottom = this.hodlY + hodlHeight / 2;

    const ballLeft = this.ball.x - ballRadius;
    const ballBottom = this.ball.y + ballRadius;
    const ballTop = this.ball.y - ballRadius;

    if (ballLeft <= hodlRight && this.ballVelocity.x < 0 &&
        ballBottom >= hodlTop && ballTop <= hodlBottom) {
      // Bounce!
      const hitPosition = (this.ball.y - this.hodlY) / (hodlHeight / 2);
      const maxAngle = 60 * (Math.PI / 180);
      const bounceAngle = hitPosition * maxAngle;

      this.ballSpeed = Math.min(BALL_CONFIG.speedMax, this.ballSpeed + BALL_CONFIG.speedIncrement);
      this.gameState.rallyHits++;

      this.ballVelocity = {
        x: Math.cos(bounceAngle) * this.ballSpeed,
        y: Math.sin(bounceAngle) * this.ballSpeed,
      };

      this.ball.x = hodlRight + ballRadius;

      // Switch to attack sprite briefly
      this.hodlSprite.setTexture('hodl_attack');
      this.time.delayedCall(200, () => {
        this.hodlSprite.setTexture('hodl_idle');
      });

      this.playSound(AUDIO_CONFIG.sounds.paddleHit);
      this.createHitParticles(this.ball.x, this.ball.y);
    }
  }

  private checkTerminalCollision(): void {
    const ballRadius = BALL_CONFIG.diameter / 2;
    const terminalWidth = 40;
    const terminalHeight = PADDLE_CONFIG.height;

    const terminalLeft = this.terminalSprite.x - terminalWidth / 2;
    const terminalTop = this.terminalY - terminalHeight / 2;
    const terminalBottom = this.terminalY + terminalHeight / 2;

    const ballRight = this.ball.x + ballRadius;
    const ballBottom = this.ball.y + ballRadius;
    const ballTop = this.ball.y - ballRadius;

    if (ballRight >= terminalLeft && this.ballVelocity.x > 0 &&
        ballBottom >= terminalTop && ballTop <= terminalBottom) {
      const hitPosition = (this.ball.y - this.terminalY) / (terminalHeight / 2);
      const maxAngle = 60 * (Math.PI / 180);
      const bounceAngle = hitPosition * maxAngle;

      this.ballSpeed = Math.min(BALL_CONFIG.speedMax, this.ballSpeed + BALL_CONFIG.speedIncrement);
      this.gameState.rallyHits++;

      this.ballVelocity = {
        x: -Math.cos(bounceAngle) * this.ballSpeed,
        y: Math.sin(bounceAngle) * this.ballSpeed,
      };

      this.ball.x = terminalLeft - ballRadius;

      // Switch to attack sprite briefly
      this.terminalSprite.setTexture('terminal_attack');
      this.time.delayedCall(200, () => {
        this.terminalSprite.setTexture('terminal_idle');
      });

      this.playSound(AUDIO_CONFIG.sounds.paddleHit);
      this.createHitParticles(this.ball.x, this.ball.y);
    }
  }

  private score(scorer: 'player' | 'opponent'): void {
    if (scorer === 'player') {
      this.gameState.playerScore++;
      this.playSound(AUDIO_CONFIG.sounds.playerScore);
    } else {
      this.gameState.opponentScore++;
      this.playSound(AUDIO_CONFIG.sounds.opponentScore);
    }

    this.events.emit('scoreUpdated', {
      playerScore: this.gameState.playerScore,
      opponentScore: this.gameState.opponentScore,
      scoringPlayer: scorer,
    });

    if (VISUAL_CONFIG.screenShake) {
      this.cameras.main.shake(VISUAL_CONFIG.shakeDuration, VISUAL_CONFIG.shakeIntensity / 1000);
    }

    if (this.gameState.playerScore >= RULES_CONFIG.winningScore) {
      this.endGame('player');
    } else if (this.gameState.opponentScore >= RULES_CONFIG.winningScore) {
      this.endGame('opponent');
    } else {
      this.gameState.phase = 'point_scored';
      this.time.delayedCall(RULES_CONFIG.scoreResetDelay, () => {
        this.gameState.phase = 'playing';
        this.serveBall(scorer === 'player' ? 'opponent' : 'player');
      });
    }
  }

  private endGame(winner: 'player' | 'opponent'): void {
    this.gameState.phase = winner === 'player' ? 'victory' : 'defeat';
    this.gameState.winner = winner;

    this.emitPhaseChange(this.gameState.phase);

    if (winner === 'player') {
      this.playSound(AUDIO_CONFIG.sounds.gameWin);
    } else {
      this.playSound(AUDIO_CONFIG.sounds.gameLose);
    }

    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
    }

    if (this.eventHandlers.onGameEnded) {
      this.eventHandlers.onGameEnded({
        winner,
        playerScore: this.gameState.playerScore,
        opponentScore: this.gameState.opponentScore,
        gameTime: this.gameState.gameTime,
        isNewHighScore: false,
      });
    }
  }

  private scheduleNextPowerUp(): void {
    const delay = Phaser.Math.Between(
      POWERUP_CONFIG.spawnIntervalMin,
      POWERUP_CONFIG.spawnIntervalMax
    );
    this.gameState.nextPowerUpSpawnTime = this.time.now + delay;
  }

  private updatePowerUps(time: number): void {
    if (!this.gameState.currentPowerUp && time >= this.gameState.nextPowerUpSpawnTime) {
      this.spawnPowerUp();
    }
  }

  private spawnPowerUp(): void {
    const types: PowerUpType[] = ['speed_boost', 'size_increase', 'slow_ball'];
    const type = types[Math.floor(Math.random() * types.length)];

    const centerX = CANVAS_CONFIG.width / 2;
    const centerY = CANVAS_CONFIG.height / 2;
    const zoneWidth = CANVAS_CONFIG.width * POWERUP_CONFIG.spawnZoneWidth;
    const zoneHeight = CANVAS_CONFIG.height * POWERUP_CONFIG.spawnZoneHeight;

    const x = centerX + (Math.random() - 0.5) * zoneWidth;
    const y = centerY + (Math.random() - 0.5) * zoneHeight;

    const color = parseInt(POWERUP_CONFIG.colors[type].replace('#', ''), 16);

    // Create outer glow ring
    this.powerUpGlow = this.add.arc(x, y, POWERUP_CONFIG.radius + 15, 0, 360, false, color, 0.3);

    // Create main orb
    this.powerUpOrb = this.add.arc(x, y, POWERUP_CONFIG.radius, 0, 360, false, color);

    // Create orbiting particles
    this.powerUpParticles = [];
    const particleCount = 6;
    for (let i = 0; i < particleCount; i++) {
      const particle = this.add.arc(x, y, 4, 0, 360, false, 0xffffff, 0.8);
      this.powerUpParticles.push(particle);
    }

    // Add icon based on type
    const icons: Record<PowerUpType, string> = {
      speed_boost: '⚡',
      size_increase: '↑',
      slow_ball: '❄',
    };
    this.powerUpIcon = this.add.text(x, y, icons[type], {
      fontSize: '16px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.gameState.currentPowerUp = {
      x,
      y,
      type,
      radius: POWERUP_CONFIG.radius,
      isActive: true,
      color: POWERUP_CONFIG.colors[type],
    };

    // Spawn animation - scale up from 0
    this.powerUpOrb.setScale(0);
    this.powerUpGlow.setScale(0);
    this.powerUpIcon?.setScale(0);

    this.tweens.add({
      targets: [this.powerUpOrb, this.powerUpGlow, this.powerUpIcon],
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });

    // Pulsing glow animation
    this.tweens.add({
      targets: this.powerUpGlow,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0.1,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Gentle bob animation on orb
    this.tweens.add({
      targets: [this.powerUpOrb, this.powerUpIcon],
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Orbiting particles animation
    this.time.addEvent({
      delay: 16,
      callback: () => this.updatePowerUpParticles(),
      loop: true,
    });
  }

  private updatePowerUpParticles(): void {
    if (!this.gameState.currentPowerUp || this.powerUpParticles.length === 0) return;

    const { x, y } = this.gameState.currentPowerUp;
    const time = this.time.now / 1000;
    const orbitRadius = POWERUP_CONFIG.radius + 25;

    this.powerUpParticles.forEach((particle, i) => {
      const angle = time * 2 + (i * Math.PI * 2) / this.powerUpParticles.length;
      particle.x = x + Math.cos(angle) * orbitRadius;
      particle.y = y + Math.sin(angle) * orbitRadius;
    });
  }

  private collectPowerUp(): void {
    if (!this.gameState.currentPowerUp) return;

    const type = this.gameState.currentPowerUp.type;
    const { x, y } = this.gameState.currentPowerUp;

    // Create collection burst effect
    this.createCollectionBurst(x, y);

    // Clean up all power-up visuals
    if (this.powerUpOrb) {
      this.powerUpOrb.destroy();
      this.powerUpOrb = null;
    }
    if (this.powerUpGlow) {
      this.powerUpGlow.destroy();
      this.powerUpGlow = null;
    }
    if (this.powerUpIcon) {
      this.powerUpIcon.destroy();
      this.powerUpIcon = null;
    }
    this.powerUpParticles.forEach(p => p.destroy());
    this.powerUpParticles = [];

    this.applyPowerUpEffect(type);

    this.gameState.activePowerUp = {
      type,
      remainingTime: POWERUP_CONFIG.duration,
      startTime: Date.now(),
    };

    this.gameState.currentPowerUp = null;
    this.scheduleNextPowerUp();

    this.playSound(AUDIO_CONFIG.sounds.powerUpCollect);
    this.events.emit('powerUpActivated', {
      type,
      duration: POWERUP_CONFIG.duration,
    });
  }

  private applyPowerUpEffect(type: PowerUpType): void {
    this.removePowerUpEffect();

    switch (type) {
      case 'speed_boost':
        this.playerPaddleSpeed = PADDLE_CONFIG.speedBoosted;
        break;
      case 'size_increase':
        this.playerPaddleHeight = PADDLE_CONFIG.heightBoosted;
        this.hodlSprite.setScale(0.8); // Grow slightly
        break;
      case 'slow_ball':
        this.ballSpeedMultiplier = BALL_CONFIG.slowMultiplier;
        break;
    }
  }

  private removePowerUpEffect(): void {
    this.playerPaddleSpeed = PADDLE_CONFIG.speed;
    this.playerPaddleHeight = PADDLE_CONFIG.height;
    this.hodlSprite.setScale(0.6);
    this.ballSpeedMultiplier = 1;
  }

  private checkPowerUpExpiration(): void {
    if (!this.gameState.activePowerUp) return;

    const elapsed = Date.now() - this.gameState.activePowerUp.startTime;
    if (elapsed >= POWERUP_CONFIG.duration) {
      const expiredType = this.gameState.activePowerUp.type;
      this.removePowerUpEffect();
      this.gameState.activePowerUp = null;

      this.playSound(AUDIO_CONFIG.sounds.powerUpExpire);
      this.events.emit('powerUpExpired', { type: expiredType });
    }
  }

  private createHitParticles(x: number, y: number): void {
    if (!VISUAL_CONFIG.particles) return;

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.add.arc(x, y, 3, 0, 360, false, 0xf7931a);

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

  private createCollectionBurst(x: number, y: number): void {
    // Expanding ring
    const ring = this.add.arc(x, y, 20, 0, 360, false, 0xffffff, 0.8);
    ring.setStrokeStyle(3, 0xffffff);
    ring.setFillStyle(0xffffff, 0);

    this.tweens.add({
      targets: ring,
      scaleX: 3,
      scaleY: 3,
      alpha: 0,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Burst particles
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.add.arc(x, y, 5, 0, 360, false, 0xffffff);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 60,
        y: y + Math.sin(angle) * 60,
        alpha: 0,
        scale: 0,
        duration: 400,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy(),
      });
    }

    // Flash effect
    const flash = this.add.arc(x, y, 40, 0, 360, false, 0xffffff, 0.6);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 2,
      duration: 200,
      onComplete: () => flash.destroy(),
    });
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
    this.gameState.playerScore = 0;
    this.gameState.opponentScore = 0;
    this.gameState.gameTime = 0;
    this.gameState.winner = null;

    if (this.powerUpOrb) {
      this.powerUpOrb.destroy();
      this.powerUpOrb = null;
    }
    if (this.powerUpGlow) {
      this.powerUpGlow.destroy();
      this.powerUpGlow = null;
    }
    if (this.powerUpIcon) {
      this.powerUpIcon.destroy();
      this.powerUpIcon = null;
    }
    this.powerUpParticles.forEach(p => p.destroy());
    this.powerUpParticles = [];
    this.gameState.currentPowerUp = null;
    this.gameState.activePowerUp = null;
    this.removePowerUpEffect();

    this.hodlY = CANVAS_CONFIG.height / 2;
    this.terminalY = CANVAS_CONFIG.height / 2;
    this.hodlSprite.y = this.hodlY;
    this.terminalSprite.y = this.terminalY;

    this.events.emit('scoreUpdated', {
      playerScore: 0,
      opponentScore: 0,
      scoringPlayer: 'player',
    });

    this.scheduleNextPowerUp();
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

  public getScores(): { player: number; opponent: number } {
    return {
      player: this.gameState.playerScore,
      opponent: this.gameState.opponentScore,
    };
  }

  public setEventHandlers(handlers: GameEventHandlers): void {
    this.eventHandlers = handlers;
  }
}
