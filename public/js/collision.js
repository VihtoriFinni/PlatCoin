/**
 * Collision Detection
 * AABB (Axis-Aligned Bounding Box) collision detection
 */

const Collision = {
  /**
   * Check if two rectangles are colliding
   * @param {Object} a - First rectangle {x, y, width, height}
   * @param {Object} b - Second rectangle {x, y, width, height}
   * @returns {boolean}
   */
  checkAABB(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  },

  /**
   * Check if player is colliding with a platform
   * @param {Object} player - Player object {x, y, width, height, vx, vy}
   * @param {Object} platform - Platform object {x, y, width, height}
   * @returns {Object|null} Collision info or null
   */
  checkPlatformCollision(player, platform) {
    if (!this.checkAABB(player, platform)) {
      return null;
    }

    // Calculate overlap on each axis
    const overlapLeft = (player.x + player.width) - platform.x;
    const overlapRight = (platform.x + platform.width) - player.x;
    const overlapTop = (player.y + player.height) - platform.y;
    const overlapBottom = (platform.y + platform.height) - player.y;

    // Find the smallest overlap
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    // Determine collision side
    let side = '';
    if (minOverlap === overlapTop) {
      side = 'top';
    } else if (minOverlap === overlapBottom) {
      side = 'bottom';
    } else if (minOverlap === overlapLeft) {
      side = 'left';
    } else if (minOverlap === overlapRight) {
      side = 'right';
    }

    return {
      side,
      overlap: minOverlap,
      platform
    };
  },

  /**
   * Resolve player collision with platforms
   * @param {Object} player - Player object
   * @param {Array} platforms - Array of platform objects
   * @returns {Object} Collision info {grounded: boolean, ceiling: boolean, wall: string|null}
   */
  resolvePlatformCollision(player, platforms) {
    let grounded = false;
    let ceiling = false;
    let wall = null;

    // Check each platform
    for (const platform of platforms) {
      const collision = this.checkPlatformCollision(player, platform);

      if (collision) {
        switch (collision.side) {
          case 'top':
            // Landing on top of platform
            player.y = platform.y - player.height;
            player.vy = 0;
            grounded = true;
            break;

          case 'bottom':
            // Hitting head on bottom of platform
            player.y = platform.y + platform.height;
            player.vy = 0;
            ceiling = true;
            break;

          case 'left':
            // Hitting left side of platform
            player.x = platform.x - player.width;
            player.vx = 0;
            wall = 'left';
            break;

          case 'right':
            // Hitting right side of platform
            player.x = platform.x + platform.width;
            player.vx = 0;
            wall = 'right';
            break;
        }
      }
    }

    return { grounded, ceiling, wall };
  },

  /**
   * Check if player collides with a coin
   * @param {Object} player - Player object
   * @param {Object} coin - Coin object {x, y, width, height, collected}
   * @returns {boolean}
   */
  checkCoinCollision(player, coin) {
    if (coin.collected) return false;

    // Use a slightly larger hitbox for coins to make collection easier
    const coinHitbox = {
      x: coin.x - 2,
      y: coin.y - 2,
      width: coin.width + 4,
      height: coin.height + 4
    };

    return this.checkAABB(player, coinHitbox);
  },

  /**
   * Check if player is colliding with goal
   * @param {Object} player - Player object
   * @param {Object} goal - Goal object {x, y, width, height}
   * @returns {boolean}
   */
  checkGoalCollision(player, goal) {
    return this.checkAABB(player, goal);
  },

  /**
   * Check if player is out of bounds (fell off screen)
   * @param {Object} player - Player object
   * @param {number} levelHeight - Height of the level
   * @returns {boolean}
   */
  isOutOfBounds(player, levelHeight) {
    return player.y > levelHeight + 50;
  },

  /**
   * Check if player is colliding with screen boundaries
   * @param {Object} player - Player object
   * @param {number} levelWidth - Width of the level
   * @param {number} levelHeight - Height of the level
   * @returns {Object} Boundary collision info
   */
  checkBoundaryCollision(player, levelWidth, levelHeight) {
    const result = {
      left: false,
      right: false,
      top: false,
      bottom: false
    };

    if (player.x < 0) {
      result.left = true;
      player.x = 0;
    }

    if (player.x + player.width > levelWidth) {
      result.right = true;
      player.x = levelWidth - player.width;
    }

    if (player.y < 0) {
      result.top = true;
      player.y = 0;
      player.vy = 0;
    }

    if (player.y + player.height > levelHeight) {
      result.bottom = true;
    }

    return result;
  },

  /**
   * Get center point of a rectangle
   * @param {Object} rect - Rectangle {x, y, width, height}
   * @returns {Object} Center point {x, y}
   */
  getCenter(rect) {
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2
    };
  },

  /**
   * Calculate distance between two points
   * @param {Object} a - Point {x, y}
   * @param {Object} b - Point {x, y}
   * @returns {number}
   */
  distance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
};
