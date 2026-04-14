const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/profile', isAuthenticated, userController.getProfile);
router.put('/profile', isAuthenticated, userController.updateProfile);
router.get('/stats', isAuthenticated, userController.getStats);
router.get('/history', isAuthenticated, userController.getHistory);
router.post('/trade-url', isAuthenticated, userController.updateTradeUrl);
router.get('/affiliate', isAuthenticated, userController.getAffiliateInfo);

module.exports = router;
