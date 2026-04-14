const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { isAuthenticated, optionalAuth } = require('../middleware/auth');

router.get('/messages', optionalAuth, chatController.getMessages);
router.post('/messages', isAuthenticated, chatController.sendMessage);
router.delete('/messages/:id', isAuthenticated, chatController.deleteMessage);

module.exports = router;
