const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateJWT } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

router.use(authenticateJWT, isAdmin);

router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);

router.post('/cases', adminController.createCase);
router.put('/cases/:id', adminController.updateCase);
router.delete('/cases/:id', adminController.deleteCase);

router.get('/items', adminController.getAllItems);
router.post('/items', adminController.createItem);
router.put('/items/:id', adminController.updateItem);

router.get('/transactions', adminController.getAllTransactions);
router.get('/statistics', adminController.getStatistics);
router.get('/revenue', adminController.getRevenueReport);

module.exports = router;
