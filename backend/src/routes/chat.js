const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');

// Get chat history
router.get('/history', chatController.getChatHistory);

// Send message (also handled via WebSocket)
router.post('/message', authenticate, chatController.sendMessage);

// Get online users
router.get('/online', chatController.getOnlineUsers);

module.exports = router;
