const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// Protected routes
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);
router.get('/balance', authenticate, userController.getBalance);
router.get('/transactions', authenticate, userController.getTransactions);
router.put('/trade-url', authenticate, userController.updateTradeUrl);

// Admin routes
router.get('/', authenticate, userController.getAllUsers);
router.get('/:id', authenticate, userController.getUserById);
router.put('/:id/ban', authenticate, userController.banUser);
router.put('/:id/role', authenticate, userController.updateUserRole);

module.exports = router;
