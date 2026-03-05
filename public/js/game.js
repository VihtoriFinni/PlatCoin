/**
 * Main Game Module
 * Handles game loop, state management, and core game logic
 */

const Game = {
  // Game states
  states: {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    GAMEOVER: 'GAMEOVER',
    VICTORY: 'VICTORY',
    COUNTDOWN: 'COUNTDOWN'
  },

  // Current state
  state: 'MENU',

  // Game objects
  player: null,

  // Game settings
  timeLimit: 60, // seconds
  timer: 60,
  score: 0,
  coinsCollected: 0,

  // Animation frame ID
  animationId: null,

  // Last frame time
  lastTime: 0,

  // Countdown
  countdownValue: 3,
  countdownTimer: null,

  // Delta time for smooth movement
  deltaTime: 1,

  /**
   * Initialize the game
   */
  init() {
    // Wait for all modules to load
    if (typeof Player === 'undefined' || typeof Renderer === 'undefined') {
      console.error('Game modules not loaded');
      return;
    }

    // Try to load sprite from localStorage first (created by sprite editor)
    const localStorageSprite = localStorage.getItem('platcoin_player_sprite');
    if (localStorageSprite) {
      Player.loadSpriteFromData(localStorageSprite)
        .then(() => {
          console.log('Custom sprite loaded from editor!');
        })
        .catch(() => {
          console.log('Failed to load editor sprite, trying file...');
          this.loadFileSprite();
        });
    } else {
      // Try to load sprite from file
      this.loadFileSprite();
    }

    console.log('PlatCoin initialized!');
    this.showMenu();
  },

  /**
   * Load sprite from file
   */
  loadFileSprite() {
    Player.loadSprite('public/assets/sprites/player.png')
      .then(() => {
        console.log('Custom sprite loaded from file!');
      })
      .catch(() => {
        console.log('Using default procedural sprite');
      });
  },

  /**
   * Show the menu screen
   */
  showMenu() {
    this.state = this.states.MENU;
    UI.reset();
  },

  /**
   * Start the game
   */
  start() {
    // Reset game state
    this.reset();

    // Change state
    this.state = this.states.COUNTDOWN;
    this.countdownValue = 3;

    // Hide menu, show HUD
    UI.hideAllScreens();
    UI.showHUD();

    // Start countdown
    this.startCountdown();
  },

  /**
   * Start countdown before game
   */
  startCountdown() {
    Renderer.clear();
    Renderer.drawCountdown(this.countdownValue);

    this.countdownTimer = setInterval(() => {
      this.countdownValue--;

      if (this.countdownValue > 0) {
        Renderer.clear();
        Renderer.drawCountdown(this.countdownValue);
      } else {
        // Clear countdown
        clearInterval(this.countdownTimer);
        // Start actual game
        this.state = this.states.PLAYING;
        this.lastTime = performance.now();
        this.gameLoop();
      }
    }, 1000);
  },

  /**
   * Reset game variables
   */
  reset() {
    // Create new player at spawn point
    this.player = new Player(Level.spawn.x, Level.spawn.y);

    // Reset level (coins)
    Level.reset();

    // Reset timer and score
    this.timer = this.timeLimit;
    this.score = 0;
    this.coinsCollected = 0;

    // Update HUD
    UI.updateHUD(this.timer, 0, Level.totalCoins, 0);
  },

  /**
   * Main game loop
   */
  gameLoop() {
    if (this.state !== this.states.PLAYING) return;

    // Calculate delta time
    const currentTime = performance.now();
    const rawDelta = (currentTime - this.lastTime) / 16.67; // Normalize to ~60fps
    this.lastTime = currentTime;
    this.deltaTime = Math.min(rawDelta, 2); // Cap delta time

    // Update game
    this.update(this.deltaTime);

    // Render game
    this.render();

    // Continue loop
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  },

  /**
   * Update game logic
   */
  update(dt) {
    // Handle input
    this.player.handleInput();

    // Update player physics
    this.player.update(dt);

    // Check platform collisions
    const collision = Collision.resolvePlatformCollision(
      this.player,
      Level.platforms
    );

    if (collision.grounded) {
      this.player.land();
    }

    // Check boundary collisions
    Collision.checkBoundaryCollision(
      this.player,
      Level.width,
      Level.height
    );

    // Check coin collisions
    Level.coins.forEach((coin, index) => {
      if (Collision.checkCoinCollision(this.player, coin)) {
        const points = Level.collectCoin(index);
        this.addScore(points);
        this.coinsCollected++;
        UI.updateHUD(this.timer, this.coinsCollected, Level.totalCoins, this.score);
      }
    });

    // Check goal collision
    if (Collision.checkGoalCollision(this.player, Level.goal)) {
      this.victory();
      return;
    }

    // Check if player fell off screen
    if (Collision.isOutOfBounds(this.player, Level.height)) {
      this.gameOver(false);
      return;
    }

    // Update timer
    this.timer -= 1/60 * dt;

    // Update timer display
    UI.updateTimer(this.timer);

    // Check time limit
    if (this.timer <= 0) {
      this.timer = 0;
      this.gameOver(false);
      return;
    }

    // Draw time warning effect when low
    if (this.timer <= 10) {
      Renderer.drawTimeWarning();
    }

    // Reset input single-frame flags
    Input.update();
  },

  /**
   * Render the game
   */
  render() {
    // Calculate camera offset
    const offset = Renderer.calculateCameraOffset(this.player);

    // Render scene
    Renderer.renderScene(this.player, offset.x, offset.y);
  },

  /**
   * Add score
   */
  addScore(points) {
    this.score += points;
  },

  /**
   * Calculate final score
   */
  calculateFinalScore() {
    // Base score from coins
    let finalScore = this.score;

    // Time bonus (10 points per second remaining)
    finalScore += Math.floor(this.timer * 10);

    return finalScore;
  },

  /**
   * Handle victory
   */
  victory() {
    this.state = this.states.VICTORY;
    this.stopGameLoop();

    const finalScore = this.calculateFinalScore();
    this.checkHighScore(finalScore);
  },

  /**
   * Handle game over
   */
  gameOver(victory) {
    this.state = this.states.GAMEOVER;
    this.stopGameLoop();

    const finalScore = this.calculateFinalScore();
    this.checkHighScore(finalScore, false);
  },

  /**
   * Check if score qualifies for high score
   */
  checkHighScore(finalScore, victory = true) {
    // Check if score is high enough for leaderboard
    const isHighScore = Leaderboard.isHighScore(finalScore);

    // Update score for submission
    this.score = finalScore;

    // Show game over screen
    UI.showGameOver(victory, finalScore, this.coinsCollected, this.timer, isHighScore);
  },

  /**
   * Stop the game loop
   */
  stopGameLoop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  },

  /**
   * Restart the game
   */
  restart() {
    this.stopGameLoop();
    this.start();
  }
};

// Initialize game when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Game.init());
} else {
  Game.init();
}
