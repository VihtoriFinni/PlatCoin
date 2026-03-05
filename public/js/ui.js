/**
 * UI Manager
 * Handles all UI elements including HUD, menus, and screens
 */

const UI = {
  // DOM elements
  screens: {
    menu: document.getElementById('menuScreen'),
    gameOver: document.getElementById('gameOverScreen')
  },
  hud: {
    container: document.getElementById('hud'),
    timer: document.getElementById('timer'),
    coinCount: document.getElementById('coinCount'),
    score: document.getElementById('score')
  },
  gameOver: {
    title: document.getElementById('gameOverTitle'),
    finalScore: document.getElementById('finalScore'),
    finalCoins: document.getElementById('finalCoins'),
    finalTime: document.getElementById('finalTime'),
    highScoreInput: document.getElementById('highScoreInput'),
    playerName: document.getElementById('playerName'),
    submitBtn: document.getElementById('submitScoreBtn'),
    leaderboard: document.getElementById('leaderboard'),
    leaderboardList: document.getElementById('leaderboardList')
  },
  buttons: {
    start: document.getElementById('startBtn'),
    restart: document.getElementById('restartBtn'),
    spriteEditor: document.getElementById('spriteEditorBtn'),
    resetSprite: document.getElementById('resetSpriteBtn')
  },

  // Current state
  isHighScore: false,

  /**
   * Initialize UI event listeners
   */
  init() {
    // Start button
    this.buttons.start.addEventListener('click', () => {
      Game.start();
    });

    // Restart button
    this.buttons.restart.addEventListener('click', () => {
      Game.restart();
    });

    // Sprite Editor button - opens editor in new tab
    this.buttons.spriteEditor.addEventListener('click', () => {
      window.open('public/assets/sprites/editor.html', '_blank');
    });

    // Reset Sprite button - clears custom sprite
    this.buttons.resetSprite.addEventListener('click', () => {
      if (confirm('Reset to default sprite?')) {
        localStorage.removeItem('platcoin_player_sprite');
        localStorage.removeItem('platcoin_sprite_width');
        localStorage.removeItem('platcoin_sprite_height');
        localStorage.removeItem('platcoin_sprite_frames');
        Player.clearSprite();
        alert('Sprite reset! Refresh the page to see the default sprite.');
      }
    });

    // Submit score button
    this.gameOver.submitBtn.addEventListener('click', () => {
      this.submitScore();
    });

    // Enter key for name input
    this.gameOver.playerName.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.submitScore();
      }
    });

    // Space/Enter to start from menu
    document.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && Game.state === 'MENU') {
        e.preventDefault();
        Game.start();
      }
    });
  },

  /**
   * Show a specific screen
   */
  showScreen(screenName) {
    // Hide all screens
    Object.values(this.screens).forEach(screen => {
      screen.classList.add('hidden');
    });

    // Show requested screen
    if (this.screens[screenName]) {
      this.screens[screenName].classList.remove('hidden');
    }
  },

  /**
   * Hide all screens
   */
  hideAllScreens() {
    Object.values(this.screens).forEach(screen => {
      screen.classList.add('hidden');
    });
  },

  /**
   * Show HUD
   */
  showHUD() {
    this.hud.container.classList.remove('hidden');
    // Show touch controls on mobile
    Input.showTouchControls(true);
  },

  /**
   * Hide HUD
   */
  hideHUD() {
    this.hud.container.classList.add('hidden');
    // Hide touch controls
    Input.showTouchControls(false);
  },

  /**
   * Update HUD values
   */
  updateHUD(timer, coins, totalCoins, score) {
    this.hud.timer.textContent = Math.ceil(timer);
    this.hud.coinCount.textContent = `${coins}/${totalCoins}`;
    this.hud.score.textContent = score;

    // Timer warning when below 10 seconds
    if (timer <= 10) {
      this.hud.timer.style.color = '#FF4444';
    } else {
      this.hud.timer.style.color = '#FFF';
    }
  },

  /**
   * Update just the timer
   */
  updateTimer(timer) {
    this.hud.timer.textContent = Math.ceil(timer);
    if (timer <= 10) {
      this.hud.timer.style.color = '#FF4444';
    } else {
      this.hud.timer.style.color = '#FFF';
    }
  },

  /**
   * Show game over screen
   */
  showGameOver(victory, score, coins, timeLeft, isHighScore) {
    this.isHighScore = isHighScore;

    // Update title
    if (victory) {
      this.gameOver.title.textContent = 'VICTORY!';
      this.gameOver.title.classList.add('victory');
    } else {
      this.gameOver.title.textContent = 'GAME OVER';
      this.gameOver.title.classList.remove('victory');
    }

    // Update score summary
    this.gameOver.finalScore.textContent = score;
    this.gameOver.finalCoins.textContent = coins;
    this.gameOver.finalTime.textContent = Math.ceil(timeLeft);

    // Show/hide high score input
    if (isHighScore) {
      this.gameOver.highScoreInput.classList.remove('hidden');
      this.gameOver.playerName.value = '';
      this.gameOver.playerName.focus();
    } else {
      this.gameOver.highScoreInput.classList.add('hidden');
    }

    // Load and display leaderboard
    this.loadLeaderboard(score);

    // Show the screen
    this.showScreen('gameOver');
  },

  /**
   * Load and display leaderboard from localStorage
   */
  loadLeaderboard(currentScore) {
    // Get scores from local leaderboard
    const scores = Leaderboard.getTopScores();
    this.displayLeaderboard(scores, currentScore);
  },

  /**
   * Display leaderboard entries
   */
  displayLeaderboard(scores, currentScore) {
    if (!scores || scores.length === 0) {
      this.gameOver.leaderboardList.innerHTML = '<p>No scores yet. Be the first!</p>';
      return;
    }

    let html = '';
    scores.forEach((entry, index) => {
      const rank = index + 1;
      const isCurrentScore = entry.score === currentScore && this.isHighScore;
      const highlightClass = isCurrentScore ? 'highlight' : '';

      html += `
        <div class="leaderboard-entry ${highlightClass}">
          <span class="leaderboard-rank">#${rank}</span>
          <span class="leaderboard-name">${this.escapeHtml(entry.name)}</span>
          <span class="leaderboard-score">${entry.score}</span>
        </div>
      `;
    });

    this.gameOver.leaderboardList.innerHTML = html;
  },

  /**
   * Submit score to local leaderboard
   */
  submitScore() {
    const name = this.gameOver.playerName.value.trim();

    if (!name) {
      this.gameOver.playerName.style.borderColor = '#FF4444';
      return;
    }

    // Disable button during submission
    this.gameOver.submitBtn.disabled = true;
    this.gameOver.submitBtn.textContent = 'Submitting...';

    // Submit to local leaderboard
    const result = Leaderboard.addScore({
      name: name,
      score: Game.score,
      coins: Game.coinsCollected,
      timeLeft: Game.timer
    });

    // Hide high score input
    this.gameOver.highScoreInput.classList.add('hidden');

    // Reload leaderboard to show new score
    this.loadLeaderboard(Game.score);

    this.gameOver.submitBtn.disabled = false;
    this.gameOver.submitBtn.textContent = 'SUBMIT';
  },

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Reset UI to initial state
   */
  reset() {
    this.hideAllScreens();
    this.showScreen('menu');
    this.hideHUD();
    this.isHighScore = false;
  }
};

// Initialize UI when script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => UI.init());
} else {
  UI.init();
}
