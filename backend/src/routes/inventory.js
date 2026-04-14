const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, inventoryController.getInventory);
router.post('/sell/:itemId', isAuthenticated, inventoryController.sellItem);
router.post('/withdraw/:itemId', isAuthenticated, inventoryController.withdrawItem);
router.get('/value', isAuthenticated, inventoryController.getInventoryValue);

module.exports = router;
