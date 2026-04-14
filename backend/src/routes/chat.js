const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticateJWT } = require('../middleware/auth');

router.get('/history', chatController.getChatHistory);
router.post('/message', authenticateJWT, chatController.sendMessage);

module.exports = router;
