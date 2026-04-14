const { Opening, User, Case, Item } = require('../../models');

module.exports = (io, socket) => {
  const sendRecentOpenings = async () => {
    try {
      const openings = await Opening.findAll({
        limit: 20,
        where: { isPublic: true },
        order: [['createdAt', 'DESC']],
        include: [
          { model: User, attributes: ['id', 'username', 'avatar'] },
          { model: Case, attributes: ['id', 'name', 'image'] },
          { model: Item, attributes: ['id', 'name', 'rarity', 'price', 'image'] }
        ]
      });
      
      socket.emit('live-feed:history', openings);
    } catch (error) {
      console.error('Failed to fetch live feed history:', error);
    }
  };

  sendRecentOpenings();

  socket.on('live-feed:subscribe', () => {
    socket.join('live-feed');
  });

  socket.on('live-feed:unsubscribe', () => {
    socket.leave('live-feed');
  });
};
