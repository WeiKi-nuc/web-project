const { ChatMessage, User } = require('../models');

exports.getChatHistory = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    const messages = await ChatMessage.findAll({
      limit: parseInt(limit),
      order: [['createdAt', 'DESC']],
      include: [{
        model: User,
        attributes: ['id', 'username', 'avatar']
      }]
    });
    
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const message = await ChatMessage.create({
      userId: req.user.id,
      content: content.trim(),
      isSystem: false
    });

    res.json({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
};
