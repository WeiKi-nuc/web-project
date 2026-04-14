const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticateJWT } = require('../middleware/auth');

router.get('/', authenticateJWT, inventoryController.getUserInventory);
router.post('/:itemId/sell', authenticateJWT, inventoryController.sellItem);
router.post('/:itemId/withdraw', authenticateJWT, inventoryController.withdrawItem);
router.post('/trade-url', authenticateJWT, inventoryController.updateTradeUrl);

module.exports = router;
