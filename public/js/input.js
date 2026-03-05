/**
 * Input Handler
 * Manages keyboard and touch input for the game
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

  // Touch states
  touch: {
    left: false,
    right: false,
    jump: false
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

  // Check if device is mobile
  isMobile: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),

  /**
   * Initialize input handlers
   */
  init() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Initialize touch controls if on mobile
    if (this.isMobile) {
      this.initTouchControls();
    }
  },

  /**
   * Initialize touch controls for mobile
   */
  initTouchControls() {
    // Prevent default touch behaviors
    document.body.addEventListener('touchmove', (e) => {
      if (e.target.closest('.touch-controls')) {
        e.preventDefault();
      }
    }, { passive: false });

    // Get touch buttons
    const touchControls = document.getElementById('touchControls');
    const touchBtns = document.querySelectorAll('.touch-btn');

    touchBtns.forEach(btn => {
      const direction = btn.dataset.direction;
      const action = btn.dataset.action;

      // Touch start
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (direction) {
          this.touch[direction] = true;
        }
        if (action === 'jump') {
          this.touch.jump = true;
          this.keys.jumpPressed = true;
        }
        btn.classList.add('active');
      });

      // Touch end
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (direction) {
          this.touch[direction] = false;
        }
        if (action === 'jump') {
          this.touch.jump = false;
        }
        btn.classList.remove('active');
      });

      // Touch cancel
      btn.addEventListener('touchcancel', (e) => {
        if (direction) {
          this.touch[direction] = false;
        }
        if (action === 'jump') {
          this.touch.jump = false;
        }
        btn.classList.remove('active');
      });
    });
  },

  /**
   * Show/hide touch controls
   */
  showTouchControls(show) {
    const touchControls = document.getElementById('touchControls');
    if (touchControls) {
      if (show) {
        touchControls.classList.remove('hidden');
      } else {
        touchControls.classList.add('hidden');
      }
    }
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
    if (this.keys.left || this.touch.left) return -1;
    if (this.keys.right || this.touch.right) return 1;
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
