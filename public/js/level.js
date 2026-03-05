/**
 * Level Data
 * Contains the level layout with platforms, coins, and goal
 */

const Level = {
  // Level dimensions
  width: 640,
  height: 180,

  // Spawn point
  spawn: { x: 20, y: 140 },

  // Goal position
  goal: { x: 600, y: 100, width: 24, height: 40 },

  // Platforms [x, y, width, height]
  platforms: [
    // Starting area ground
    { x: 0, y: 160, width: 80, height: 20, type: 'ground' },

    // First jump series
    { x: 100, y: 140, width: 40, height: 8, type: 'platform' },
    { x: 160, y: 120, width: 40, height: 8, type: 'platform' },
    { x: 220, y: 100, width: 50, height: 8, type: 'platform' },

    // Central platforms
    { x: 300, y: 80, width: 40, height: 8, type: 'platform' },
    { x: 360, y: 100, width: 40, height: 8, type: 'platform' },
    { x: 280, y: 140, width: 60, height: 8, type: 'platform' },

    // Vertical climbing section (increased gaps for easier passage)
    { x: 420, y: 145, width: 35, height: 8, type: 'platform' },
    { x: 420, y: 108, width: 35, height: 8, type: 'platform' },
    { x: 420, y: 71, width: 35, height: 8, type: 'platform' },
    { x: 420, y: 34, width: 55, height: 8, type: 'platform' },

    // Top section
    { x: 490, y: 70, width: 40, height: 8, type: 'platform' },
    { x: 540, y: 100, width: 40, height: 8, type: 'platform' },
    { x: 590, y: 140, width: 50, height: 8, type: 'platform' },

    // Goal platform
    { x: 580, y: 160, width: 60, height: 20, type: 'ground' },
  ],

  // Coins [x, y]
  coins: [
    // Starting area
    { x: 40, y: 145 },
    { x: 60, y: 145 },

    // First jump series
    { x: 120, y: 125 },
    { x: 180, y: 105 },
    { x: 235, y: 85 },
    { x: 250, y: 85 },

    // Central platforms
    { x: 320, y: 65 },
    { x: 380, y: 85 },
    { x: 300, y: 125 },
    { x: 310, y: 125 },
    { x: 320, y: 125 },

    // Vertical climbing
    { x: 437, y: 128 },
    { x: 437, y: 91 },
    { x: 437, y: 54 },
    { x: 447, y: 20 },
    { x: 462, y: 20 },

    // Top section
    { x: 510, y: 55 },
    { x: 560, y: 85 },
    { x: 610, y: 125 },

    // Goal area
    { x: 605, y: 145 },
    { x: 620, y: 145 },
  ],

  // Background elements (clouds, decorations)
  decorations: [
    // Clouds
    { x: 50, y: 30, type: 'cloud' },
    { x: 200, y: 50, type: 'cloud' },
    { x: 350, y: 25, type: 'cloud' },
    { x: 500, y: 40, type: 'cloud' },

    // Hills in background
    { x: 0, y: 150, type: 'hill', size: 'large' },
    { x: 300, y: 155, type: 'hill', size: 'medium' },
    { x: 500, y: 152, type: 'hill', size: 'small' },
  ],

  // Coin properties
  coinWidth: 10,
  coinHeight: 10,
  coinValue: 10,

  // Total coins in level
  get totalCoins() {
    return this.coins.length;
  },

  /**
   * Initialize coins (set collected state to false)
   */
  initCoins() {
    this.coins.forEach(coin => {
      coin.collected = false;
      coin.width = this.coinWidth;
      coin.height = this.coinHeight;
      coin.animFrame = 0;
    });
  },

  /**
   * Collect a coin at the given index
   */
  collectCoin(index) {
    if (index >= 0 && index < this.coins.length) {
      this.coins[index].collected = true;
      return this.coinValue;
    }
    return 0;
  },

  /**
   * Get collected coins count
   */
  getCollectedCount() {
    return this.coins.filter(c => c.collected).length;
  },

  /**
   * Reset the level
   */
  reset() {
    this.initCoins();
  },

  /**
   * Draw platforms
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} offsetX - Camera offset
   * @param {number} offsetY - Camera offset
   */
  drawPlatforms(ctx, offsetX, offsetY) {
    this.platforms.forEach(platform => {
      const screenX = Math.floor(platform.x - offsetX);
      const screenY = Math.floor(platform.y - offsetY);

      // Platform colors based on type
      const colors = {
        ground: { top: '#8B4513', body: '#654321', edge: '#A0522D' },
        platform: { top: '#DEB887', body: '#CD853F', edge: '#F5DEB3' }
      };

      const c = colors[platform.type] || colors.platform;

      // Draw platform body
      ctx.fillStyle = c.body;
      ctx.fillRect(screenX, screenY, platform.width, platform.height);

      // Draw top edge
      ctx.fillStyle = c.top;
      ctx.fillRect(screenX, screenY, platform.width, 3);

      // Draw edge highlights
      ctx.fillStyle = c.edge;
      ctx.fillRect(screenX, screenY, 2, platform.height);
      ctx.fillRect(screenX + platform.width - 2, screenY, 2, platform.height);

      // Add texture (brick pattern for ground)
      if (platform.type === 'ground') {
        ctx.fillStyle = '#5D3A1A';
        for (let x = 4; x < platform.width - 4; x += 16) {
          ctx.fillRect(screenX + x, screenY + 4, 12, 3);
          ctx.fillRect(screenX + x + 6, screenY + 11, 12, 3);
        }
      }
    });
  },

  /**
   * Draw coins
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} offsetX - Camera offset
   * @param {number} offsetY - Camera offset
   */
  drawCoins(ctx, offsetX, offsetY) {
    this.coins.forEach(coin => {
      if (coin.collected) return;

      const screenX = Math.floor(coin.x - offsetX);
      const screenY = Math.floor(coin.y - offsetY);

      // Coin animation
      coin.animFrame = (coin.animFrame + 0.1) % 4;

      // Draw coin (ellipse with shine)
      ctx.save();
      ctx.translate(screenX + coin.width / 2, screenY + coin.height / 2);

      // Scale based on animation frame (spinning effect)
      const scaleX = Math.abs(Math.cos(coin.animFrame * Math.PI / 2));
      ctx.scale(scaleX, 1);

      // Coin body
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.ellipse(0, 0, coin.width / 2, coin.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Coin edge
      ctx.strokeStyle = '#DAA520';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Shine
      if (scaleX > 0.3) {
        ctx.fillStyle = '#FFF8DC';
        ctx.beginPath();
        ctx.ellipse(-1, -1, 2, 1, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  },

  /**
   * Draw goal
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} offsetX - Camera offset
   * @param {number} offsetY - Camera offset
   */
  drawGoal(ctx, offsetX, offsetY) {
    const screenX = Math.floor(this.goal.x - offsetX);
    const screenY = Math.floor(this.goal.y - offsetY);

    // Draw flag pole
    ctx.fillStyle = '#654321';
    ctx.fillRect(screenX + 10, screenY, 4, this.goal.height);

    // Draw flag
    ctx.fillStyle = '#FF4444';
    ctx.beginPath();
    ctx.moveTo(screenX + 14, screenY + 5);
    ctx.lineTo(screenX + 35, screenY + 12);
    ctx.lineTo(screenX + 14, screenY + 19);
    ctx.closePath();
    ctx.fill();

    // Draw star on flag
    ctx.fillStyle = '#FFD700';
    ctx.font = '10px Arial';
    ctx.fillText('★', screenX + 18, screenY + 16);

    // Pole top
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(screenX + 8, screenY - 2, 8, 4);
  },

  /**
   * Draw background decorations
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} offsetX - Camera offset
   * @param {number} offsetY - Camera offset
   */
  drawDecorations(ctx, offsetX, offsetY) {
    // Draw with parallax effect (slower movement)
    const parallax = 0.3;

    this.decorations.forEach(dec => {
      const screenX = Math.floor(dec.x * parallax - offsetX * parallax);
      const screenY = Math.floor(dec.y - offsetY);

      if (dec.type === 'cloud') {
        this.drawCloud(ctx, screenX, screenY);
      } else if (dec.type === 'hill') {
        this.drawHill(ctx, screenX, screenY, dec.size);
      }
    });
  },

  /**
   * Draw a cloud
   */
  drawCloud(ctx, x, y) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.arc(x + 8, y - 2, 10, 0, Math.PI * 2);
    ctx.arc(x + 16, y, 8, 0, Math.PI * 2);
    ctx.arc(x + 8, y + 2, 6, 0, Math.PI * 2);
    ctx.fill();
  },

  /**
   * Draw a hill
   */
  drawHill(ctx, x, y, size) {
    const sizes = { small: 20, medium: 30, large: 40 };
    const height = sizes[size] || 30;

    ctx.fillStyle = '#90EE90';
    ctx.beginPath();
    ctx.moveTo(x - height, y);
    ctx.quadraticCurveTo(x, y - height * 0.6, x + height, y);
    ctx.fill();
  }
};

// Initialize coins on load
Level.initCoins();
