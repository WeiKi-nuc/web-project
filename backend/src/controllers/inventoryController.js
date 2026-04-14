const { InventoryItem, Item, User } = require('../models');
const steamService = require('../services/steamService');

exports.getUserInventory = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const where = { userId: req.user.id };
    if (status) where.status = status;

    const inventory = await InventoryItem.findAndCountAll({
      where,
      include: [{ model: Item }],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      items: inventory.rows,
      total: inventory.count,
      page: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

exports.sellItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const inventoryItem = await InventoryItem.findOne({
      where: { id: itemId, userId: req.user.id, status: 'available' },
      include: [Item]
    });

    if (!inventoryItem) {
      return res.status(404).json({ error: 'Item not found or already sold' });
    }

    const sellPrice = inventoryItem.Item.price * 0.85;

    await inventoryItem.update({ status: 'sold', soldAt: new Date() });
    await User.increment('balance', { by: sellPrice, where: { id: req.user.id } });

    const updatedUser = await User.findByPk(req.user.id);
    
    req.io.to(`user:${req.user.id}`).emit('balance:update', { newBalance: updatedUser.balance });

    res.json({
      success: true,
      item: inventoryItem,
      sellPrice,
      newBalance: updatedUser.balance
    });
  } catch (error) {
    console.error('Sell item error:', error);
    res.status(500).json({ error: 'Failed to sell item' });
  }
};

exports.withdrawItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { tradeUrl } = req.body;

    if (!tradeUrl) {
      return res.status(400).json({ error: 'Trade URL is required' });
    }

    const tradeValidation = await steamService.validateTradeOffer(tradeUrl);
    if (!tradeValidation.valid) {
      return res.status(400).json({ error: tradeValidation.error });
    }

    const inventoryItem = await InventoryItem.findOne({
      where: { id: itemId, userId: req.user.id, status: 'available' },
      include: [Item]
    });

    if (!inventoryItem) {
      return res.status(404).json({ error: 'Item not available for withdrawal' });
    }

    await inventoryItem.update({ 
      status: 'withdrawing',
      tradeId: `pending_${Date.now()}`
    });

    res.json({
      success: true,
      message: 'Withdrawal request submitted. Please accept the trade offer on Steam.',
      estimatedTime: '5-15 minutes'
    });
  } catch (error) {
    console.error('Withdraw error:', error);
    res.status(500).json({ error: 'Failed to process withdrawal' });
  }
};

exports.updateTradeUrl = async (req, res) => {
  try {
    const { tradeUrl } = req.body;
    
    const validation = await steamService.validateTradeOffer(tradeUrl);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    await User.update({ tradeUrl }, { where: { id: req.user.id } });
    
    res.json({ success: true, message: 'Trade URL updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update trade URL' });
  }
};
