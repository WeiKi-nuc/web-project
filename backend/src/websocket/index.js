const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const chatHandler = require('./chatHandler');
const caseOpenHandler = require('./caseOpenHandler');
const miniGameHandler = require('./miniGameHandler');
const logger = require('../utils/logger');

let io;

const initWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.userId);
        
        if (user && !user.banned) {
          socket.userId = user.id;
          socket.user = user;
        }
      }
      
      next();
    } catch (error) {
      // Allow connection even without valid token (for public events)
      next();
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}, User: ${socket.userId || 'anonymous'}`);

    // Join user-specific room for private messages
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Initialize handlers
    chatHandler(io, socket);
    caseOpenHandler(io, socket);
    miniGameHandler(io, socket);

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('WebSocket not initialized');
  }
  return io;
};

module.exports = {
  initWebSocket,
  getIO
};
