const logger = require('../utils/logger');

const connectedUsers = new Map();
const crashGames = new Map();

const initWebSocket = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on('authenticate', (data) => {
      connectedUsers.set(socket.id, {
        socketId: socket.id,
        userId: data.userId,
        username: data.username
      });
      socket.join(`user:${data.userId}`);
    });

    socket.on('chat:send', async (data) => {
      io.emit('chat:message', {
        id: Date.now(),
        userId: data.userId,
        username: data.username,
        avatar: data.avatar,
        message: data.message,
        timestamp: new Date()
      });
    });

    socket.on('case:opening', (data) => {
      io.emit('case:drop', {
        userId: data.userId,
        username: data.username,
        caseName: data.caseName,
        itemName: data.itemName,
        itemImage: data.itemImage,
        rarity: data.rarity,
        value: data.value,
        timestamp: new Date()
      });
    });

    socket.on('crash:join', (data) => {
      socket.join('crash:game');
      io.to('crash:game').emit('crash:player_joined', {
        userId: data.userId,
        username: data.username,
        betAmount: data.betAmount
      });
    });

    socket.on('crash:cashout', (data) => {
      io.to('crash:game').emit('crash:player_cashout', {
        userId: data.userId,
        username: data.username,
        multiplier: data.multiplier,
        winAmount: data.winAmount
      });
    });

    socket.on('jackpot:join', (data) => {
      socket.join('jackpot:game');
      io.to('jackpot:game').emit('jackpot:player_joined', {
        userId: data.userId,
        username: data.username,
        betAmount: data.betAmount
      });
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(socket.id);
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });

  startCrashGame(io);
  startJackpotGame(io);
};

function startCrashGame(io) {
  let multiplier = 1.00;
  let crashPoint = generateCrashPoint();
  let gameActive = false;

  setInterval(() => {
    if (!gameActive) {
      gameActive = true;
      multiplier = 1.00;
      crashPoint = generateCrashPoint();
      io.to('crash:game').emit('crash:start', { crashPoint });
    }

    if (multiplier >= crashPoint) {
      io.to('crash:game').emit('crash:crashed', { multiplier });
      gameActive = false;
    } else {
      multiplier += 0.01;
      io.to('crash:game').emit('crash:tick', { multiplier: multiplier.toFixed(2) });
    }
  }, 100);
}

function generateCrashPoint() {
  const random = Math.random();
  return Math.max(1.00, (1 / (1 - random)).toFixed(2));
}

function startJackpotGame(io) {
  let timeRemaining = 60;
  let totalPot = 0;
  const participants = [];

  setInterval(() => {
    timeRemaining--;
    io.to('jackpot:game').emit('jackpot:tick', {
      timeRemaining,
      totalPot,
      participants
    });

    if (timeRemaining <= 0) {
      if (participants.length > 0) {
        const winner = selectWinner(participants, totalPot);
        io.to('jackpot:game').emit('jackpot:winner', { winner });
      }
      timeRemaining = 60;
      totalPot = 0;
      participants.length = 0;
    }
  }, 1000);
}

function selectWinner(participants, totalPot) {
  const random = Math.random() * totalPot;
  let cumulative = 0;
  for (const p of participants) {
    cumulative += p.betAmount;
    if (random <= cumulative) {
      return p;
    }
  }
  return participants[0];
}

module.exports = { initWebSocket, connectedUsers };