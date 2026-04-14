const CaseService = require('../services/caseService');
const logger = require('../utils/logger');

module.exports = (io, socket) => {
  // Start case opening animation
  socket.on('case:open', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('case:error', { error: 'Authentication required' });
      }

      const { caseId } = data;

      // Open case and get result
      const result = await CaseService.openCase(socket.userId, caseId);

      // Generate animation data
      const animationData = CaseService.generateAnimationData(result);

      // Send animation start event
      socket.emit('case:opening', {
        caseId,
        animationData,
        duration: 5000 // 5 seconds animation
      });

      // Send result after animation
      setTimeout(() => {
        socket.emit('case:result', {
          caseId,
          item: result.item,
          isRare: result.isRare
        });

        // Broadcast to all users if it's a rare item
        if (result.isRare) {
          io.emit('case:rareWin', {
            user: {
              id: socket.userId,
              username: socket.user.username,
              avatar: socket.user.avatar
            },
            item: result.item,
            caseName: result.caseName
          });
        }
      }, 5000);

    } catch (error) {
      logger.error('Case open error:', error);
      socket.emit('case:error', { 
        error: error.message || 'Failed to open case' 
      });
    }
  });

  // Quick open (skip animation)
  socket.on('case:quickOpen', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('case:error', { error: 'Authentication required' });
      }

      const { caseId } = data;
      const result = await CaseService.openCase(socket.userId, caseId);

      socket.emit('case:quickResult', {
        caseId,
        item: result.item
      });

    } catch (error) {
      logger.error('Case quick open error:', error);
      socket.emit('case:error', { 
        error: error.message || 'Failed to open case' 
      });
    }
  });

  // Batch open multiple cases
  socket.on('case:batchOpen', async (data) => {
    try {
      if (!socket.userId) {
        return socket.emit('case:error', { error: 'Authentication required' });
      }

      const { caseId, count } = data;
      
      if (count < 2 || count > 10) {
        return socket.emit('case:error', { error: 'Invalid batch count' });
      }

      const results = await CaseService.batchOpenCases(socket.userId, caseId, count);

      socket.emit('case:batchResult', {
        caseId,
        count,
        items: results.items,
        totalValue: results.totalValue
      });

    } catch (error) {
      logger.error('Case batch open error:', error);
      socket.emit('case:error', { 
        error: error.message || 'Failed to batch open cases' 
      });
    }
  });
};
