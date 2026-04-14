const { ChatMessage } = require('../../models');
const { Op } = require('sequelize');

module.exports = (io, socket) => {
  const sendRecentMessages = async () => {
    try {
      const messages = await ChatMessage.findAll({
        limit: 50,
        order: [['createdAt', 'DESC']],
        include: [{
          model: require('../../models').User,
          attributes: ['id', 'username', 'avatar']
        }]
      });
      
      socket.emit('chat:history', messages.reverse());
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  };

  sendRecentMessages();

  socket.on('chat:send', async ({ content }) => {
    if (!socket.user || !content || content.trim().length === 0) {
      return;
    }

    if (content.length > 500) {
      return socket.emit('chat:error', { message: 'Message too long' });
    }

    try {
      const message = await ChatMessage.create({
        userId: socket.user.id,
        content: content.trim(),
        isSystem: false
      });

      io.emit('chat:message', {
        id: message.id,
        userId: socket.user.id,
        username: socket.user.username,
        userAvatar: socket.user.avatar,
        content: content.trim(),
        timestamp: message.createdAt,
        isSystem: false
      });
    } catch (error) {
      console.error('Failed to save chat message:', error);
    }
  });
};
