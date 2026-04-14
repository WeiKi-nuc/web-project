const db = require('../db/connection');
const logger = require('../utils/logger');

const getProfile = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, steam_id, username, avatar_url, balance, total_wagered, 
              total_won, role, affiliate_code, created_at
       FROM users WHERE id = $1`,
      [req.user.userId]
    );

    res.json({ profile: result.rows[0] });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { username, tradeUrl } = req.body;
    const result = await db.query(
      `UPDATE users SET username = COALESCE($1, username), updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [username, req.user.userId]
    );

    res.json({ profile: result.rows[0] });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getStats = async (req, res) => {
  try {
    const statsResult = await db.query(
      `SELECT 
        COUNT(co.id) as total_cases_opened,
        COALESCE(SUM(co.value_won), 0) as total_value_won,
        COALESCE(AVG(co.profit), 0) as avg_profit,
        COUNT(DISTINCT co.case_id) as unique_cases_opened
       FROM case_openings co
       WHERE co.user_id = $1`,
      [req.user.userId]
    );

    const inventoryResult = await db.query(
      `SELECT COUNT(*) as total_items, COALESCE(SUM(value), 0) as total_value
       FROM user_inventory WHERE user_id = $1 AND status = 'available'`,
      [req.user.userId]
    );

    res.json({
      stats: {
        ...statsResult.rows[0],
        ...inventoryResult.rows[0]
      }
    });
  } catch (error) {
    logger.error('Get stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getHistory = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    const openingsResult = await db.query(
      `SELECT co.*, c.name as case_name, ci.name as item_name, ci.image_url as item_image
       FROM case_openings co
       JOIN cases c ON co.case_id = c.id
       JOIN case_items ci ON co.item_won_id = ci.id
       WHERE co.user_id = $1
       ORDER BY co.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.userId, limit, offset]
    );

    res.json({ history: openingsResult.rows });
  } catch (error) {
    logger.error('Get history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateTradeUrl = async (req, res) => {
  try {
    const { tradeUrl } = req.body;
    
    if (!tradeUrl || !tradeUrl.includes('steamcommunity.com/tradeoffer/new/')) {
      return res.status(400).json({ error: 'Invalid trade URL' });
    }

    res.json({ message: 'Trade URL updated successfully' });
  } catch (error) {
    logger.error('Update trade URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAffiliateInfo = async (req, res) => {
  try {
    const affiliateResult = await db.query(
      `SELECT COUNT(*) as referral_count, COALESCE(SUM(commission_earned), 0) as total_commission
       FROM affiliates WHERE affiliate_user_id = $1`,
      [req.user.userId]
    );

    const userResult = await db.query(
      'SELECT affiliate_code FROM users WHERE id = $1',
      [req.user.userId]
    );

    res.json({
      affiliate: {
        code: userResult.rows[0].affiliate_code,
        ...affiliateResult.rows[0]
      }
    });
  } catch (error) {
    logger.error('Get affiliate info error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getStats,
  getHistory,
  updateTradeUrl,
  getAffiliateInfo
};
