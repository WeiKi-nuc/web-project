const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated, isNotAuthenticated } = require('../middleware/auth');

router.get('/steam', isNotAuthenticated, authController.steamLogin);
router.get('/steam/callback', authController.steamCallback);
router.get('/logout', isAuthenticated, authController.logout);
router.get('/me', isAuthenticated, authController.getCurrentUser);
router.post('/refresh-token', isAuthenticated, authController.refreshToken);

module.exports = router;
