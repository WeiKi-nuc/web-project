const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

// All admin routes require admin role
router.use(authenticate, requireRole(['admin', 'moderator']));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);
router.get('/stats', adminController.getDetailedStats);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/ban', adminController.banUser);
router.put('/users/:id/unban', adminController.unbanUser);

// Case management
router.get('/cases', adminController.getAllCases);
router.post('/cases', adminController.createCase);
router.put('/cases/:id', adminController.updateCase);
router.delete('/cases/:id', adminController.deleteCase);

// Item management
router.get('/items', adminController.getAllItems);
router.post('/items', adminController.createItem);
router.put('/items/:id', adminController.updateItem);

// Transaction management
router.get('/transactions', adminController.getAllTransactions);
router.put('/transactions/:id/approve', adminController.approveTransaction);
router.put('/transactions/:id/reject', adminController.rejectTransaction);

// Chat moderation
router.get('/chat/logs', adminController.getChatLogs);
router.delete('/chat/messages/:id', adminController.deleteChatMessage);

module.exports = router;
