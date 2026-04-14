const db = require('../db/connection');
const logger = require('../utils/logger');

const getMessages = async (req, res) => {
  try {
    const { limit = 50, before } = req.query;
    
    let query = `SELECT cm.*, u.username, u.avatar_url 
                 FROM chat_messages cm
                 JOIN users u ON cm.user_id = u.id
                 WHERE cm.is_deleted = false`;
    const params = [];
    
    if (before) {
      params.push(before);
      query += ` AND cm.created_at < $${params.length}`;
    }
    
    params.push(limit);
    query += ` ORDER BY cm.created_at DESC LIMIT $${params.length}`;
    
    const result = await db.query(query, params);
    res.json({ messages: result.rows.reverse() });
  } catch (error) {
    logger.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    if (message.length > 500) {
      return res.status(400).json({ error: 'Message too long' });
    }

    const result = await db.query(
      `INSERT INTO chat_messages (user_id, message)
       VALUES ($1, $2) RETURNING *`,
      [req.user.userId, message.trim()]
    );

    const userResult = await db.query(
      'SELECT username, avatar_url FROM users WHERE id = $1',
      [req.user.userId]
    );

    const messageWithUser = {
      ...result.rows[0],
      username: userResult.rows[0].username,
      avatar_url: userResult.rows[0].avatar_url
    };

    req.app.get('io').emit('chat:message', messageWithUser);

    res.json({ message: messageWithUser });
  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    
    const messageResult = await db.query(
      'SELECT * FROM chat_messages WHERE id = $1',
      [id]
    );

    if (messageResult.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = messageResult.rows[0].user_id === req.user.userId;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await db.query(
      'UPDATE chat_messages SET is_deleted = true WHERE id = $1',
      [id]
    );

    req.app.get('io').emit('chat:delete', { id });

    res.json({ success: true });
  } catch (error) {
    logger.error('Delete message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  deleteMessage
};
