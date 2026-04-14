const db = require('../db/connection');
const logger = require('../utils/logger');

const getDashboardStats = async (req, res) => {
  try {
    const usersCount = await db.query('SELECT COUNT(*) FROM users');
    const totalWagered = await db.query('SELECT COALESCE(SUM(total_wagered), 0) as total FROM users');
    const casesOpened = await db.query('SELECT COUNT(*) FROM case_openings');
    const pendingWithdrawals = await db.query(
      "SELECT COUNT(*) FROM withdrawals WHERE status = 'pending'"
    );

    res.json({
      stats: {
        totalUsers: parseInt(usersCount.rows[0].count),
        totalWagered: parseFloat(totalWagered.rows[0].total),
        totalCasesOpened: parseInt(casesOpened.rows[0].count),
        pendingWithdrawals: parseInt(pendingWithdrawals.rows[0].count)
      }
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { limit = 50, offset = 0, search } = req.query;
    
    let query = `SELECT id, steam_id, username, avatar_url, balance, role, created_at 
                 FROM users`;
    const params = [];
    
    if (search) {
      params.push(`%${search}%`);
      query += ` WHERE username ILIKE $${params.length}`;
    }
    
    params.push(limit, offset);
    query += ` ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    
    const result = await db.query(query, params);
    res.json({ users: result.rows });
  } catch (error) {
    logger.error('Get all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { balance, role } = req.body;
    
    const result = await db.query(
      `UPDATE users SET balance = COALESCE($1, balance), 
       role = COALESCE($2, role), updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [balance, role, id]
    );

    res.json({ user: result.rows[0] });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createCase = async (req, res) => {
  try {
    const { name, slug, description, imageUrl, price, rtp, category } = req.body;
    
    const result = await db.query(
      `INSERT INTO cases (name, slug, description, image_url, price, rtp, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, slug, description, imageUrl, price, rtp, category]
    );

    res.json({ case: result.rows[0] });
  } catch (error) {
    logger.error('Create case error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateCase = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, imageUrl, price, rtp, isActive, category } = req.body;
    
    const result = await db.query(
      `UPDATE cases SET name = COALESCE($1, name), 
       description = COALESCE($2, description),
       image_url = COALESCE($3, image_url),
       price = COALESCE($4, price),
       rtp = COALESCE($5, rtp),
       is_active = COALESCE($6, is_active),
       category = COALESCE($7, category),
       updated_at = NOW()
       WHERE id = $8 RETURNING *`,
      [name, description, imageUrl, price, rtp, isActive, category, id]
    );

    res.json({ case: result.rows[0] });
  } catch (error) {
    logger.error('Update case error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteCase = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM cases WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    logger.error('Delete case error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const addCaseItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, imageUrl, rarity, probability, value } = req.body;
    
    const result = await db.query(
      `INSERT INTO case_items (case_id, name, image_url, rarity, probability, value)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [id, name, imageUrl, rarity, probability, value]
    );

    res.json({ item: result.rows[0] });
  } catch (error) {
    logger.error('Add case item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPendingWithdrawals = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT w.*, u.username, u.steam_id 
       FROM withdrawals w
       JOIN users u ON w.user_id = u.id
       WHERE w.status = 'pending'
       ORDER BY w.created_at ASC`
    );

    res.json({ withdrawals: result.rows });
  } catch (error) {
    logger.error('Get pending withdrawals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const processWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const result = await db.query(
      `UPDATE withdrawals SET status = $1, processed_at = NOW()
       WHERE id = $2 RETURNING *`,
      [status, id]
    );

    res.json({ withdrawal: result.rows[0] });
  } catch (error) {
    logger.error('Process withdrawal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dailyStats = await db.query(
      `SELECT DATE(created_at) as date, 
              COUNT(*) as openings,
              SUM(value_won) as total_won,
              SUM(profit) as total_profit
       FROM case_openings
       WHERE created_at BETWEEN $1 AND $2
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [startDate || '2024-01-01', endDate || 'NOW()']
    );

    res.json({ analytics: dailyStats.rows });
  } catch (error) {
    logger.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser,
  createCase,
  updateCase,
  deleteCase,
  addCaseItem,
  getPendingWithdrawals,
  processWithdrawal,
  getAnalytics
};
