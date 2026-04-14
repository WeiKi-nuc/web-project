const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticate } = require('../middleware/auth');

// Protected routes
router.get('/', authenticate, inventoryController.getInventory);
router.get('/steam', authenticate, inventoryController.getSteamInventory);
router.post('/withdraw', authenticate, inventoryController.withdrawItem);
router.post('/sell', authenticate, inventoryController.sellItem);
router.post('/upgrade', authenticate, inventoryController.upgradeItem);

module.exports = router;
