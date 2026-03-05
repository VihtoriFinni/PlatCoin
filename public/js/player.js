/**
 * Player Class
 * Handles player physics, movement, and sprite animation
 */

class Player {
  // Sprite image (shared across all instances)
  static spriteImage = null;
  static spriteLoaded = false;

  constructor(x, y) {
    // Position
    this.x = x;
    this.y = y;

    // Dimensions (in pixels)
    this.width = 12;
    this.height = 16;

    // Velocity
    this.vx = 0;
    this.vy = 0;

    // Physics constants
    this.gravity = 0.5;
    this.friction = 0.85;
    this.moveSpeed = 0.5;
    this.maxSpeed = 3;
    this.jumpForce = -7;
    this.variableJumpMult = 0.5; // For variable jump height

    // State
    this.grounded = false;
    this.facingRight = true;
    this.isJumping = false;

    // Animation
    this.animFrame = 0;
    this.animTimer = 0;
    this.animDelay = 8; // Frames between animation changes
    this.state = 'idle'; // idle, run, jump

    // Sprite info (will be drawn as pixel art)
    this.spriteColors = {
      body: '#E74C3C',
      head: '#F39C12',
      pants: '#3498DB',
      shoes: '#2C3E50'
    };
  }

  /**
   * Update player physics and animation
   * @param {number} dt - Delta time multiplier
   */
  update(dt) {
    // Apply gravity
    this.vy += this.gravity * dt;

    // Apply friction
    this.vx *= this.friction;

    // Limit velocity
    this.vx = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.vx));
    this.vy = Math.max(-10, Math.min(10, this.vy));

    // Stop very small velocities
    if (Math.abs(this.vx) < 0.1) this.vx = 0;

    // Update position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Update animation
    this.updateAnimation();
  }

  /**
   * Update sprite animation based on state
   */
  updateAnimation() {
    this.animTimer++;

    // Determine animation state
    if (!this.grounded) {
      this.state = 'jump';
    } else if (Math.abs(this.vx) > 0.5) {
      this.state = 'run';
    } else {
      this.state = 'idle';
    }

    // Update animation frame
    if (this.animTimer >= this.animDelay) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    // Update facing direction
    if (this.vx > 0.1) {
      this.facingRight = true;
    } else if (this.vx < -0.1) {
      this.facingRight = false;
    }
  }

  /**
   * Handle input for movement
   */
  handleInput() {
    const horizontal = Input.getHorizontal();

    // Apply movement force
    this.vx += horizontal * this.moveSpeed;

    // Jump
    if (Input.isJumpJustPressed() && this.grounded) {
      this.jump();
    }

    // Variable jump height (hold longer = jump higher)
    if (!Input.isPressed('jump') && this.vy < 0 && this.isJumping) {
      this.vy *= this.variableJumpMult;
    }
  }

  /**
   * Perform jump
   */
  jump() {
    this.vy = this.jumpForce;
    this.grounded = false;
    this.isJumping = true;
  }

  /**
   * Land on ground
   */
  land() {
    this.grounded = true;
    this.isJumping = false;
  }

  /**
   * Set position
   */
  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
  }

  /**
   * Get hitbox for collision detection
   */
  getHitbox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  /**
   * Draw player sprite (pixel art style)
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} offsetX - Camera offset X
   * @param {number} offsetY - Camera offset Y
   */
  draw(ctx, offsetX, offsetY) {
    const screenX = Math.floor(this.x - offsetX);
    const screenY = Math.floor(this.y - offsetY);

    ctx.save();

    // Flip sprite if facing left
    if (!this.facingRight) {
      // Move to right edge of sprite position, then flip
      ctx.translate(screenX + this.width, screenY);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(screenX, screenY);
    }

    // Draw sprite from image if loaded, otherwise draw procedural sprite
    if (Player.spriteLoaded && Player.spriteImage) {
      this.drawImageSprite(ctx);
    } else {
      this.drawSprite(ctx);
    }

    ctx.restore();
  }

  /**
   * Draw sprite from loaded image
   * @param {CanvasRenderingContext2D} ctx
   */
  drawImageSprite(ctx) {
    const totalFrames = Math.floor(Player.spriteImage.width / this.width) || 4;
    const frameWidth = Player.spriteImage.width / totalFrames;
    const frameHeight = Player.spriteImage.height;

    let frameIndex = 0;
    if (this.state === 'jump') {
      frameIndex = Math.min(3, totalFrames - 1); // Jump frame (last frame)
    } else if (this.state === 'run') {
      // Run frames alternate (frames 1 and 2, or wrap around)
      const runFrame = 1 + (this.animFrame % 2);
      frameIndex = Math.min(runFrame, totalFrames - 1);
    } else {
      frameIndex = 0; // Idle frame
    }

    // Draw the appropriate frame
    ctx.drawImage(
      Player.spriteImage,
      frameIndex * frameWidth, 0, frameWidth, frameHeight, // Source
      0, 0, this.width, this.height // Destination
    );
  }

  /**
   * Draw the actual pixel art sprite
   * @param {CanvasRenderingContext2D} ctx
   */
  drawSprite(ctx) {
    const colors = this.spriteColors;
    const px = (x, y, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    };

    // Animation offset for run cycle
    const runOffset = this.state === 'run' ? (this.animFrame % 2) * -1 : 0;

    // Head (4x4)
    for (let y = 0; y < 4; y++) {
      for (let x = 3; x < 7; x++) {
        px(x, y, colors.head);
      }
    }

    // Eyes
    px(4, 1, '#000');
    px(5, 1, '#000');

    // Body/shirt (4x5)
    for (let y = 4; y < 9; y++) {
      for (let x = 3; x < 7; x++) {
        px(x, y, colors.body);
      }
    }

    // Arms
    px(2, 5 + runOffset, colors.body);
    px(7, 5 - runOffset, colors.body);
    px(2, 6 + runOffset, colors.body);
    px(7, 6 - runOffset, colors.body);

    // Pants (4x3)
    for (let y = 9; y < 12; y++) {
      for (let x = 3; x < 7; x++) {
        px(x, y, colors.pants);
      }
    }

    // Legs
    px(3, 12 + runOffset, colors.pants);
    px(6, 12 - runOffset, colors.pants);
    px(3, 13 + runOffset, colors.pants);
    px(6, 13 - runOffset, colors.pants);

    // Shoes
    px(2, 14 + runOffset, colors.shoes);
    px(3, 14 + runOffset, colors.shoes);
    px(6, 14 - runOffset, colors.shoes);
    px(7, 14 - runOffset, colors.shoes);

    // Hat
    px(2, 0, colors.body);
    px(7, 0, colors.body);
    px(3, -1, colors.body);
    px(4, -1, colors.body);
    px(5, -1, colors.body);
    px(6, -1, colors.body);
  }

  /**
   * Load sprite image from file
   * @param {string} src - Path to sprite image
   * @returns {Promise}
   */
  static loadSprite(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        Player.spriteImage = img;
        Player.spriteLoaded = true;
        console.log('Sprite loaded successfully!');
        resolve(img);
      };
      img.onerror = () => {
        console.warn('Failed to load sprite, using procedural sprite');
        Player.spriteLoaded = false;
        reject(new Error('Failed to load sprite'));
      };
      img.src = src;
    });
  }

  /**
   * Load sprite from base64 data URL (from sprite editor)
   * @param {string} dataUrl - Base64 encoded image data
   * @returns {Promise}
   */
  static loadSpriteFromData(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        Player.spriteImage = img;
        Player.spriteLoaded = true;
        console.log('Sprite loaded from data URL!');
        resolve(img);
      };
      img.onerror = () => {
        console.warn('Failed to load sprite data');
        Player.spriteLoaded = false;
        reject(new Error('Failed to load sprite data'));
      };
      img.src = dataUrl;
    });
  }

  /**
   * Clear custom sprite (return to procedural)
   */
  static clearSprite() {
    Player.spriteImage = null;
    Player.spriteLoaded = false;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Player;
}
