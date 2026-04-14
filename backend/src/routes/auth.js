const express = require('express');
const passport = require('passport');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// Steam authentication
router.get('/steam', passport.authenticate('steam'));
router.get('/steam/return', 
  passport.authenticate('steam', { failureRedirect: '/login' }),
  authController.steamCallback
);

// JWT authentication
router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authController.refreshToken);

// Get current user
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
