const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateJWT } = require('../middleware/auth');

router.get('/steam', authController.initiateSteamAuth);
router.get('/steam/callback', authController.handleSteamCallback);
router.get('/me', authenticateJWT, authController.getCurrentUser);
router.post('/logout', authenticateJWT, authController.logout);

module.exports = router;
