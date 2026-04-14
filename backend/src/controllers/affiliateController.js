const db = require('../db/connection');
const logger = require('../utils/logger');

const generateCode = async (req, res) => {
  try {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    await db.query(
      'UPDATE users SET affiliate_code = $1 WHERE id = $2',
      [code, req.user.userId]
    );

    res.json({ code });
  } catch (error) {
    logger.error('Generate affiliate code error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const claimAffiliate = async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');
    
    const { code } = req.params;
    const userId = req.user.userId;

    const affiliateUser = await client.query(
      'SELECT id FROM users WHERE affiliate_code = $1',
      [code]
    );

    if (affiliateUser.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invalid affiliate code' });
    }

    const existingClaim = await client.query(
      'SELECT * FROM affiliates WHERE referred_user_id = $1',
      [userId]
    );

    if (existingClaim.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Already claimed an affiliate code' });
    }

    await client.query(
      `INSERT INTO affiliates (affiliate_user_id, referred_user_id)
       VALUES ($1, $2)`,
      [affiliateUser.rows[0].id, userId]
    );

    await client.query(
      'UPDATE users SET referred_by = $1 WHERE id = $2',
      [affiliateUser.rows[0].id, userId]
    );

    await client.query('COMMIT');

    res.json({ success: true, message: 'Affiliate code claimed successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Claim affiliate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const getAffiliateStats = async (req, res) => {
  try {
    const statsResult = await db.query(
      `SELECT COUNT(*) as referral_count, 
              COALESCE(SUM(commission_earned), 0) as total_commission
       FROM affiliates WHERE affiliate_user_id = $1`,
      [req.user.userId]
    );

    const referralsResult = await db.query(
      `SELECT u.id, u.username, u.avatar_url, u.created_at
       FROM affiliates a
       JOIN users u ON a.referred_user_id = u.id
       WHERE a.affiliate_user_id = $1
       ORDER BY a.created_at DESC
       LIMIT 50`,
      [req.user.userId]
    );

    res.json({
      stats: statsResult.rows[0],
      referrals: referralsResult.rows
    });
  } catch (error) {
    logger.error('Get affiliate stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const withdrawCommission = async (req, res) => {
  try {
    const { amount } = req.body;

    const statsResult = await db.query(
      'SELECT COALESCE(SUM(commission_earned), 0) as total FROM affiliates WHERE affiliate_user_id = $1',
      [req.user.userId]
    );

    if (parseFloat(statsResult.rows[0].total) < amount) {
      return res.status(400).json({ error: 'Insufficient commission balance' });
    }

    await db.query(
      'UPDATE users SET balance = balance + $1 WHERE id = $2',
      [amount, req.user.userId]
    );

    res.json({ success: true, message: 'Commission withdrawn successfully' });
  } catch (error) {
    logger.error('Withdraw commission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  generateCode,
  claimAffiliate,
  getAffiliateStats,
  withdrawCommission
};
