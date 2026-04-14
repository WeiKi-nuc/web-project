const db = require('../db/connection');
const logger = require('../utils/logger');

const crashGames = new Map();
const jackpotGames = new Map();

const getAllGames = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM minigames WHERE is_active = true'
    );
    res.json({ games: result.rows });
  } catch (error) {
    logger.error('Get all games error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getGameById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT * FROM minigames WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }

    res.json({ game: result.rows[0] });
  } catch (error) {
    logger.error('Get game by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const playCoinflip = async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');
    
    const { betAmount, choice } = req.body;
    const userId = req.user.userId;

    const userResult = await client.query(
      'SELECT balance FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (userResult.rows[0].balance < betAmount) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = result === choice;
    const winAmount = won ? betAmount * 1.95 : 0;

    await client.query(
      'UPDATE users SET balance = balance - $1 + $2 WHERE id = $3',
      [betAmount, winAmount, userId]
    );

    const balanceResult = await client.query(
      'SELECT balance FROM users WHERE id = $1',
      [userId]
    );

    await client.query(
      `INSERT INTO minigame_sessions (user_id, game_id, bet_amount, result, win_amount, game_data)
       VALUES ($1, 1, $2, $3, $4, $5)`,
      [userId, betAmount, won ? 'win' : 'lose', winAmount, { choice, result }]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      result,
      won,
      winAmount,
      newBalance: balanceResult.rows[0].balance
    });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Play coinflip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const joinCrash = async (req, res) => {
  try {
    const { betAmount, autoCashout } = req.body;
    const userId = req.user.userId;

    const userResult = await db.query(
      'SELECT balance FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows[0].balance < betAmount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    await db.query(
      'UPDATE users SET balance = balance - $1 WHERE id = $2',
      [betAmount, userId]
    );

    res.json({
      success: true,
      betAmount,
      autoCashout
    });
  } catch (error) {
    logger.error('Join crash error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const crashCashout = async (req, res) => {
  try {
    const { gameId, multiplier } = req.body;
    const userId = req.user.userId;

    const betAmount = 100;
    const winAmount = betAmount * multiplier;

    await db.query(
      'UPDATE users SET balance = balance + $1 WHERE id = $2',
      [winAmount, userId]
    );

    res.json({
      success: true,
      multiplier,
      winAmount
    });
  } catch (error) {
    logger.error('Crash cashout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getCrashHistory = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const result = await db.query(
      `SELECT ms.*, u.username 
       FROM minigame_sessions ms
       JOIN users u ON ms.user_id = u.id
       WHERE ms.game_id = 2 AND ms.result = 'win'
       ORDER BY ms.created_at DESC
       LIMIT $1`,
      [limit]
    );

    res.json({ history: result.rows });
  } catch (error) {
    logger.error('Get crash history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const joinJackpot = async (req, res) => {
  try {
    const { betAmount } = req.body;
    const userId = req.user.userId;

    const userResult = await db.query(
      'SELECT balance FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows[0].balance < betAmount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    await db.query(
      'UPDATE users SET balance = balance - $1 WHERE id = $2',
      [betAmount, userId]
    );

    res.json({
      success: true,
      betAmount,
      message: 'Joined jackpot successfully'
    });
  } catch (error) {
    logger.error('Join jackpot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getCurrentJackpot = async (req, res) => {
  try {
    res.json({
      jackpot: {
        totalPot: 1500.00,
        participants: [],
        timeRemaining: 60
      }
    });
  } catch (error) {
    logger.error('Get current jackpot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllGames,
  getGameById,
  playCoinflip,
  joinCrash,
  crashCashout,
  getCrashHistory,
  joinJackpot,
  getCurrentJackpot
};
