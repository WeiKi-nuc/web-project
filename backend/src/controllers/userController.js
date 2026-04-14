const { User, Opening, Transaction, InventoryItem } = require('../models');
const { Op, fn, col } = require('sequelize');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['steamId'] }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { tradeUrl } = req.body;
    
    await User.update(
      { tradeUrl },
      { where: { id: req.user.id } }
    );
    
    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['steamId'] }
    });
    
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const totalOpenings = await Opening.count({ where: { userId } });
    const totalSpent = await Opening.sum('value', { where: { userId } }) || 0;
    const inventoryCount = await InventoryItem.count({ where: { userId, status: 'available' } });
    
    const totalDeposits = await Transaction.sum('amount', {
      where: { userId, type: 'deposit', status: 'completed' }
    }) || 0;

    res.json({
      totalOpenings,
      totalSpent,
      inventoryCount,
      totalDeposits
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
};
