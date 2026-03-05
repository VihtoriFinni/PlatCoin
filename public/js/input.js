/**
 * Input Handler
 * Manages keyboard input for the game
 */

const Input = {
  // Key states
  keys: {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false, // True only on the frame jump is pressed
    restart: false,
    restartPressed: false
  },

  // Key codes
  keyMap: {
    'ArrowLeft': 'left',
    'ArrowRight': 'right',
    'ArrowUp': 'up',
    'ArrowDown': 'down',
    'KeyA': 'left',
    'KeyD': 'right',
    'KeyW': 'up',
    'KeyS': 'down',
    'Space': 'jump',
    'Enter': 'restart',
    'KeyR': 'restart'
  },

  /**
   * Initialize input handlers
   */
  init() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  },

  /**
   * Handle key down event
   */
  handleKeyDown(e) {
    const action = this.keyMap[e.code];
    if (!action) return;

    // Prevent default for game keys
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    this.keys[action] = true;

    // Track single-frame press for jump
    if (action === 'jump') {
      this.keys.jumpPressed = true;
    }

    // Track single-frame press for restart
    if (action === 'restart') {
      this.keys.restartPressed = true;
    }
  },

  /**
   * Handle key up event
   */
  handleKeyUp(e) {
    const action = this.keyMap[e.code];
    if (!action) return;

    this.keys[action] = false;
  },

  /**
   * Reset single-frame press flags
   * Call this at the end of each game frame
   */
  update() {
    this.keys.jumpPressed = false;
    this.keys.restartPressed = false;
  },

  /**
   * Check if a key is pressed
   */
  isPressed(action) {
    return this.keys[action] || false;
  },

  /**
   * Check if jump was just pressed this frame
   */
  isJumpJustPressed() {
    return this.keys.jumpPressed;
  },

  /**
   * Check if restart was just pressed this frame
   */
  isRestartJustPressed() {
    return this.keys.restartPressed;
  },

  /**
   * Get horizontal input (-1, 0, or 1)
   */
  getHorizontal() {
    if (this.keys.left) return -1;
    if (this.keys.right) return 1;
    return 0;
  },

  /**
   * Get vertical input (-1, 0, or 1)
   */
  getVertical() {
    if (this.keys.up) return -1;
    if (this.keys.down) return 1;
    return 0;
  }
};

// Initialize input when script loads
Input.init();
