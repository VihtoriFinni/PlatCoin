/**
 * Local Leaderboard System
 * Stores scores in browser localStorage with fake player data
 */

const Leaderboard = {
  storageKey: 'platcoin_leaderboard',
  maxScores: 10,

  // Fake player data for initial leaderboard
  fakePlayers: [
    { name: 'COINMASTER', score: 850, coins: 20, timeLeft: 45 },
    { name: 'PIXELJUMPER', score: 720, coins: 18, timeLeft: 38 },
    { name: 'RETROKING', score: 680, coins: 16, timeLeft: 42 },
    { name: 'SPRITESTAR', score: 590, coins: 15, timeLeft: 35 },
    { name: 'PLATFORMPRO', score: 510, coins: 14, timeLeft: 30 },
    { name: 'JUMPMASTER', score: 450, coins: 12, timeLeft: 28 },
    { name: 'COINHUNTER', score: 380, coins: 11, timeLeft: 25 },
    { name: 'PIXELNINJA', score: 320, coins: 10, timeLeft: 22 },
    { name: 'RETROFAN', score: 250, coins: 8, timeLeft: 18 },
    { name: 'NEWBIE', score: 150, coins: 5, timeLeft: 10 }
  ],

  /**
   * Initialize the leaderboard with fake data if empty
   */
  init() {
    if (!localStorage.getItem(this.storageKey)) {
      console.log('Initializing leaderboard with fake data...');
      this.saveScores(this.fakePlayers);
    }
  },

  /**
   * Get all scores from localStorage
   */
  getScores() {
    const data = localStorage.getItem(this.storageKey);
    if (!data) return [];

    try {
      const scores = JSON.parse(data);
      return scores.sort((a, b) => b.score - a.score);
    } catch (e) {
      console.error('Error parsing leaderboard data:', e);
      return [];
    }
  },

  /**
   * Save scores to localStorage
   */
  saveScores(scores) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(scores));
    } catch (e) {
      console.error('Error saving leaderboard:', e);
    }
  },

  /**
   * Get top N scores
   */
  getTopScores(limit = 10) {
    return this.getScores().slice(0, limit);
  },

  /**
   * Add a new score to the leaderboard
   */
  addScore(scoreData) {
    const scores = this.getScores();

    const newScore = {
      name: scoreData.name,
      score: scoreData.score,
      coins: scoreData.coins,
      timeLeft: scoreData.timeLeft,
      date: new Date().toISOString()
    };

    scores.push(newScore);

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);

    // Keep only top scores
    const trimmedScores = scores.slice(0, this.maxScores);

    this.saveScores(trimmedScores);

    // Return with rank
    const rank = trimmedScores.findIndex(s =>
      s.name === newScore.name &&
      s.score === newScore.score &&
      s.date === newScore.date
    ) + 1;

    return { ...newScore, rank };
  },

  /**
   * Check if a score qualifies for the leaderboard
   */
  isHighScore(score) {
    const scores = this.getScores();

    if (scores.length < this.maxScores) {
      return true;
    }

    const lowestScore = scores[scores.length - 1].score;
    return score > lowestScore;
  },

  /**
   * Clear all scores (for testing)
   */
  clearScores() {
    localStorage.removeItem(this.storageKey);
  },

  /**
   * Reset to default fake scores
   */
  resetToDefaults() {
    this.saveScores(this.fakePlayers);
  }
};

// Initialize on load
Leaderboard.init();
