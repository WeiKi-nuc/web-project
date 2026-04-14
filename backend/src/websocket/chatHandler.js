const ChatService = require('../services/chatService');
const logger = require('../utils/logger');

module.exports = (io, socket) => {
  // Join chat room
  socket.on('chat:join', () => {
    socket.join('chat:global');
    socket.to('chat:global').emit('chat:userJoined', {
      userId: socket.userId,
      timestamp: new Date()
    });
  });

  // Leave chat room
  socket.on('chat:leave', () => {
    socket.leave('chat:global');
    socket.to('chat:global').emit('chat:userLeft', {
      userId: socket.userId,
      timestamp: new Date()
    });
  });

  // Send message
  socket.on('chat:message', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('chat:error', { error: 'Authentication required' });
      }

      const { message } = data;
      
      // Validate message
      if (!message || message.trim().length === 0) {
        return socket.emit('chat:error', { error: 'Message cannot be empty' });
      }

      if (message.length > 500) {
        return socket.emit('chat:error', { error: 'Message too long' });
      }

      // Save message to database
      const chatMessage = await ChatService.createMessage({
        userId: socket.userId,
        username: socket.user.username,
        avatar: socket.user.avatar,
        message: message.trim(),
        room: 'global'
      });

      // Broadcast to all users in chat room
      io.to('chat:global').emit('chat:message', chatMessage);
    } catch (error) {
      logger.error('Chat message error:', error);
      socket.emit('chat:error', { error: 'Failed to send message' });
    }
  });

  // Delete message (admin only)
  socket.on('chat:delete', async (data) => {
    try {
      if (!socket.userId || socket.user.role !== 'admin') {
        return socket.emit('chat:error', { error: 'Unauthorized' });
      }

      const { messageId } = data;
      await ChatService.deleteMessage(messageId);
      
      io.to('chat:global').emit('chat:messageDeleted', { messageId });
    } catch (error) {
      logger.error('Chat delete error:', error);
      socket.emit('chat:error', { error: 'Failed to delete message' });
    }
  });

  // Typing indicator
  socket.on('chat:typing', (data) => {
    socket.to('chat:global').emit('chat:typing', {
      userId: socket.userId,
      username: socket.user?.username,
      isTyping: data.isTyping
    });
  });
};
