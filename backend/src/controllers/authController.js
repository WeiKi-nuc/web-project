const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

class AuthController {
  // Steam OAuth callback
  async steamCallback(req, res) {
    try {
      const steamUser = req.user;
      
      // Find or create user
      let user = await User.findOne({ where: { steamId: steamUser.id } });
      
      if (!user) {
        user = await User.create({
          steamId: steamUser.id,
          username: steamUser.displayName,
          avatar: steamUser.photos[2].value,
          profileUrl: steamUser.profileUrl,
          balance: 0,
          role: 'user'
        });
      } else {
        // Update user info
        await user.update({
          username: steamUser.displayName,
          avatar: steamUser.photos[2].value,
          profileUrl: steamUser.profileUrl
        });
      }

      // Generate JWT
      const token = this.generateToken(user);
      
      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
    } catch (error) {
      logger.error('Steam auth error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }
  }

  // JWT Login (for non-Steam auth)
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isValid = await user.comparePassword(password);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user);

      res.json({
        user: this.sanitizeUser(user),
        token,
        refreshToken
      });
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  // Register new user
  async register(req, res, next) {
    try {
      const { email, password, username } = req.body;

      // Check if user exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      const user = await User.create({
        email,
        password,
        username,
        balance: 0,
        role: 'user'
      });

      const token = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user);

      res.status(201).json({
        user: this.sanitizeUser(user),
        token,
        refreshToken
      });
    } catch (error) {
      logger.error('Registration error:', error);
      next(error);
    }
  }

  // Logout
  async logout(req, res) {
    // In a more complex setup, you might want to blacklist the token
    res.json({ message: 'Logged out successfully' });
  }

  // Refresh token
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(401).json({ error: 'Refresh token required' });
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findByPk(decoded.userId);

      if (!user) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      const newToken = this.generateToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      res.json({
        token: newToken,
        refreshToken: newRefreshToken
      });
    } catch (error) {
      logger.error('Token refresh error:', error);
      res.status(401).json({ error: 'Invalid refresh token' });
    }
  }

  // Get current user
  async getCurrentUser(req, res) {
    res.json({ user: this.sanitizeUser(req.user) });
  }

  // Helper methods
  generateToken(user) {
    return jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
  }

  generateRefreshToken(user) {
    return jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
  }

  sanitizeUser(user) {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      balance: user.balance,
      role: user.role,
      steamId: user.steamId,
      tradeUrl: user.tradeUrl,
      createdAt: user.createdAt
    };
  }
}

module.exports = new AuthController();
