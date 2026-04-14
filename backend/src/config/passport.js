const SteamStrategy = require('passport-steam').Strategy;

module.exports = (passport) => {
  passport.serializeUser((user, done) => {
    done(null, user);
  });

  passport.deserializeUser((obj, done) => {
    done(null, obj);
  });

  passport.use(new SteamStrategy({
    returnURL: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/steam/callback`,
    realm: process.env.BACKEND_URL || 'http://localhost:5000',
    apiKey: process.env.STEAM_API_KEY
  }, (identifier, profile, done) => {
    const user = {
      steamId: identifier.replace('https://steamcommunity.com/openid/id/', ''),
      displayName: profile.displayName,
      photos: profile.photos
    };
    return done(null, user);
  }));
};
