/**
 * Renderer
 * Handles all canvas drawing operations
 */

const Renderer = {
  canvas: null,
  ctx: null,

  // Game resolution (internal)
  width: 320,
  height: 180,

  // Background gradient
  skyColors: {
    top: '#87CEEB',
    bottom: '#E0F6FF'
  },

  /**
   * Initialize renderer
   */
  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // Disable smoothing for pixel art look
    this.ctx.imageSmoothingEnabled = false;
  },

  /**
   * Clear the canvas and draw background
   */
  clear() {
    // Draw sky gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, this.skyColors.top);
    gradient.addColorStop(1, this.skyColors.bottom);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);
  },

  /**
   * Draw the entire game scene
   * @param {Player} player - The player object
   * @param {number} offsetX - Camera X offset
   * @param {number} offsetY - Camera Y offset
   */
  renderScene(player, offsetX, offsetY) {
    this.clear();

    // Draw background decorations (with parallax)
    Level.drawDecorations(this.ctx, offsetX, offsetY);

    // Draw platforms
    Level.drawPlatforms(this.ctx, offsetX, offsetY);

    // Draw coins
    Level.drawCoins(this.ctx, offsetX, offsetY);

    // Draw goal
    Level.drawGoal(this.ctx, offsetX, offsetY);

    // Draw player
    player.draw(this.ctx, offsetX, offsetY);
  },

  /**
   * Draw a simple rectangle (useful for debugging)
   */
  drawRect(x, y, width, height, color = 'red') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
  },

  /**
   * Draw text
   */
  drawText(text, x, y, size = 8, color = '#FFF') {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px 'Press Start 2P', monospace`;
    this.ctx.fillText(text, Math.floor(x), Math.floor(y));
  },

  /**
   * Draw centered text
   */
  drawCenteredText(text, y, size = 16, color = '#FFF') {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px 'Press Start 2P', monospace`;
    this.ctx.textAlign = 'center';
    this.ctx.fillText(text, this.width / 2, Math.floor(y));
    this.ctx.textAlign = 'left';
  },

  /**
   * Draw a loading screen
   */
  drawLoading() {
    this.clear();
    this.drawCenteredText('LOADING...', this.height / 2, 12, '#FFD700');
  },

  /**
   * Calculate camera offset to follow player
   * @param {Player} player - The player object
   * @returns {Object} Camera offset {x, y}
   */
  calculateCameraOffset(player) {
    // Center player on screen
    let offsetX = player.x + player.width / 2 - this.width / 2;
    let offsetY = player.y + player.height / 2 - this.height / 2;

    // Clamp to level bounds
    offsetX = Math.max(0, Math.min(Level.width - this.width, offsetX));
    offsetY = Math.max(0, Math.min(Level.height - this.height, offsetY));

    return { x: offsetX, y: offsetY };
  },

  /**
   * Draw a fade effect
   * @param {number} alpha - Opacity (0-1)
   * @param {string} color - Color to fade to
   */
  drawFade(alpha, color = '#000') {
    this.ctx.fillStyle = color;
    this.ctx.globalAlpha = alpha;
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.globalAlpha = 1;
  },

  /**
   * Draw a countdown timer
   */
  drawCountdown(seconds) {
    this.drawFade(0.5);
    this.drawCenteredText(seconds.toString(), this.height / 2, 48, '#FFD700');
  },

  /**
   * Draw time warning effect (screen flashes red)
   */
  drawTimeWarning() {
    // Subtle red pulsing around edges
    const pulse = (Math.sin(Date.now() / 200) + 1) / 2;
    this.ctx.strokeStyle = `rgba(255, 0, 0, ${pulse * 0.5})`;
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(0, 0, this.width, this.height);
  },

  /**
   * Draw coin collection effect
   */
  drawCoinEffect(x, y) {
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = '8px Arial';
    this.ctx.fillText('+10', x, y - 10);
  },

  /**
   * Get the canvas context
   */
  getContext() {
    return this.ctx;
  }
};

// Initialize renderer when script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Renderer.init());
} else {
  Renderer.init();
}
