const passport = require('passport');
const SteamStrategy = require('passport-steam').Strategy;
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const steamService = require('../services/steamService');

passport.use(new SteamStrategy({
  returnURL: process.env.STEAM_RETURN_URL,
  realm: process.env.STEAM_REALM,
  apiKey: process.env.STEAM_API_KEY
}, async (identifier, profile, done) => {
  try {
    const steamId = identifier.match(/\/id\/(\d+)$/)?.[1] || profile.id;
    
    let user = await User.findOne({ where: { steamId } });
    
    if (!user) {
      const adminIds = (process.env.ADMIN_STEAM_IDS || '').split(',').map(id => id.trim());
      const role = adminIds.includes(steamId) ? 'admin' : 'user';
      
      user = await User.create({
        steamId,
        username: profile.displayName || 'Steam User',
        avatar: profile.photos?.[2]?.value || null,
        profileUrl: profile._json?.profileurl || null,
        role
      });
    } else {
      const playerData = await steamService.getPlayerSummaries(steamId);
      if (playerData) {
        user.username = playerData.personaname;
        user.avatar = playerData.avatarfull;
        user.profileUrl = playerData.profileurl;
        await user.save();
      }
    }

    done(null, user);
  } catch (error) {
    done(error);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findByPk(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

exports.initiateSteamAuth = (req, res, next) => {
  passport.authenticate('steam', { failureRedirect: '/login' })(req, res, next);
};

exports.handleSteamCallback = (req, res, next) => {
  passport.authenticate('steam', { failureRedirect: '/login' }, (err, user) => {
    if (err || !user) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
    }

    const token = jwt.sign(
      { userId: user.id, steamId: user.steamId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
  })(req, res, next);
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['steamId', 'createdAt', 'updatedAt'] }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.json({ success: true });
  });
};
