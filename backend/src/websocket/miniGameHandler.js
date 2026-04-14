const MiniGameService = require('../services/miniGameService');
const logger = require('../utils/logger');

module.exports = (io, socket) => {
  // Join mini-game room
  socket.on('game:join', (data) => {
    const { gameType } = data;
    socket.join(`game:${gameType}`);
  });

  // Leave mini-game room
  socket.on('game:leave', (data) => {
    const { gameType } = data;
    socket.leave(`game:${gameType}`);
  });

  // Coinflip
  socket.on('coinflip:create', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const { amount, side } = data;
      const game = await MiniGameService.createCoinflip(socket.userId, amount, side);
      
      socket.emit('coinflip:created', game);
      io.to('game:coinflip').emit('coinflip:new', game);
    } catch (error) {
      logger.error('Coinflip create error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });

  socket.on('coinflip:join', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const { gameId } = data;
      const result = await MiniGameService.joinCoinflip(gameId, socket.userId);
      
      io.to('game:coinflip').emit('coinflip:result', result);
    } catch (error) {
      logger.error('Coinflip join error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });

  // Roulette
  socket.on('roulette:bet', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const { amount, betType } = data;
      const bet = await MiniGameService.placeRouletteBet(socket.userId, amount, betType);
      
      socket.emit('roulette:betPlaced', bet);
      io.to('game:roulette').emit('roulette:newBet', {
        userId: socket.userId,
        username: socket.user.username,
        amount,
        betType
      });
    } catch (error) {
      logger.error('Roulette bet error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });

  // Crash
  socket.on('crash:bet', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const { amount } = data;
      const bet = await MiniGameService.placeCrashBet(socket.userId, amount);
      
      socket.emit('crash:betPlaced', bet);
    } catch (error) {
      logger.error('Crash bet error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });

  socket.on('crash:cashout', async () => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const result = await MiniGameService.cashoutCrash(socket.userId);
      
      socket.emit('crash:cashedOut', result);
      io.to('game:crash').emit('crash:playerCashedOut', {
        userId: socket.userId,
        username: socket.user.username,
        multiplier: result.multiplier,
        winnings: result.winnings
      });
    } catch (error) {
      logger.error('Crash cashout error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });

  // Jackpot
  socket.on('jackpot:join', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('game:error', { error: 'Authentication required' });
      }

      const { items } = data;
      const entry = await MiniGameService.joinJackpot(socket.userId, items);
      
      socket.emit('jackpot:joined', entry);
      io.to('game:jackpot').emit('jackpot:newEntry', {
        userId: socket.userId,
        username: socket.user.username,
        items,
        totalValue: entry.totalValue
      });
    } catch (error) {
      logger.error('Jackpot join error:', error);
      socket.emit('game:error', { error: error.message });
    }
  });
};

// Broadcast game updates
const broadcastGameUpdate = (gameType, data) => {
  const io = require('./index').getIO();
  io.to(`game:${gameType}`).emit(`${gameType}:update`, data);
};

module.exports.broadcastGameUpdate = broadcastGameUpdate;
