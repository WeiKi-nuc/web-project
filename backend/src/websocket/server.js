const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User, ChatMessage } = require('../models');
const chatHandler = require('./handlers/chatHandler');
const liveFeedHandler = require('./handlers/liveFeedHandler');

module.exports = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.userId, {
          attributes: ['id', 'username', 'avatar', 'role', 'balance']
        });
        
        if (user) {
          socket.user = user;
          socket.join(`user:${user.id}`);
        }
      }
      
      next();
    } catch (error) {
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user?.username || 'Guest'}`);
    
    chatHandler(io, socket);
    liveFeedHandler(io, socket);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user?.username || 'Guest'}`);
    });
  });

  return io;
};
