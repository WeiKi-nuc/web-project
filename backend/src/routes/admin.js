const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/dashboard', isAuthenticated, isAdmin, adminController.getDashboardStats);
router.get('/users', isAuthenticated, isAdmin, adminController.getAllUsers);
router.put('/users/:id', isAuthenticated, isAdmin, adminController.updateUser);
router.delete('/users/:id', isAuthenticated, isAdmin, adminController.deleteUser);
router.post('/cases', isAuthenticated, isAdmin, adminController.createCase);
router.put('/cases/:id', isAuthenticated, isAdmin, adminController.updateCase);
router.delete('/cases/:id', isAuthenticated, isAdmin, adminController.deleteCase);
router.post('/cases/:id/items', isAuthenticated, isAdmin, adminController.addCaseItem);
router.get('/withdrawals', isAuthenticated, isAdmin, adminController.getPendingWithdrawals);
router.put('/withdrawals/:id', isAuthenticated, isAdmin, adminController.processWithdrawal);
router.get('/analytics', isAuthenticated, isAdmin, adminController.getAnalytics);

module.exports = router;
