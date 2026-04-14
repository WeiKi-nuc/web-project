const jwt = require('jsonwebtoken');
const db = require('../db/connection');
const logger = require('../utils/logger');

const steamLogin = (req, res, next) => {
  next();
};

const steamCallback = async (req, res) => {
  try {
    if (!req.user) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }

    const { steamId, displayName, photos } = req.user;
    let user = await db.query(
      'SELECT * FROM users WHERE steam_id = $1',
      [steamId]
    );

    if (user.rows.length === 0) {
      const affiliateCode = generateAffiliateCode();
      const result = await db.query(
        `INSERT INTO users (steam_id, username, avatar_url, affiliate_code)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [steamId, displayName, photos[2]?.value || photos[0]?.value, affiliateCode]
      );
      user = result;
    }

    const token = jwt.sign(
      { userId: user.rows[0].id, steamId },
      process.env.JWT_SECRET || 'jwt-secret',
      { expiresIn: '7d' }
    );

    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
  } catch (error) {
    logger.error('Steam callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
  }
};

const logout = (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
};

const getCurrentUser = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, steam_id, username, avatar_url, balance, total_wagered, 
              total_won, role, affiliate_code, created_at
       FROM users WHERE id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const refreshToken = async (req, res) => {
  try {
    const token = jwt.sign(
      { userId: req.user.userId, steamId: req.user.steamId },
      process.env.JWT_SECRET || 'jwt-secret',
      { expiresIn: '7d' }
    );
    res.json({ token });
  } catch (error) {
    logger.error('Refresh token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

function generateAffiliateCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

module.exports = {
  steamLogin,
  steamCallback,
  logout,
  getCurrentUser,
  refreshToken
};
