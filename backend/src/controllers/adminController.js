const { User, Case, Item, Opening, Transaction, sequelize } = require('../models');
const { Op, fn, col } = require('sequelize');

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const where = {};
    if (search) where.username = { [Op.iLike]: `%${search}%` };
    
    const users = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['steamId'] }
    });

    res.json({
      data: users.rows,
      total: users.count,
      page: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['steamId'] }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { balance, role } = req.body;
    await User.update(
      { balance, role },
      { where: { id: req.params.id } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

exports.createCase = async (req, res) => {
  try {
    const newCase = await Case.create(req.body);
    res.status(201).json(newCase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create case' });
  }
};

exports.updateCase = async (req, res) => {
  try {
    await Case.update(req.body, { where: { id: req.params.id } });
    const updatedCase = await Case.findByPk(req.params.id);
    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update case' });
  }
};

exports.deleteCase = async (req, res) => {
  try {
    await Case.update({ isActive: false }, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete case' });
  }
};

exports.getAllItems = async (req, res) => {
  try {
    const items = await Item.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items' });
  }
};

exports.createItem = async (req, res) => {
  try {
    const item = await Item.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create item' });
  }
};

exports.updateItem = async (req, res) => {
  try {
    await Item.update(req.body, { where: { id: req.params.id } });
    const item = await Item.findByPk(req.params.id);
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update item' });
  }
};

exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [{ model: User, attributes: ['id', 'username'] }],
      order: [['createdAt', 'DESC']],
      limit: 100
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

exports.getStatistics = async (req, res) => {
  try {
    const [totalUsers, totalCases, totalOpenings, totalRevenue] = await Promise.all([
      User.count(),
      Case.count({ where: { isActive: true } }),
      Opening.count(),
      Transaction.sum('amount', { where: { type: 'deposit', status: 'completed' } })
    ]);

    res.json({
      totalUsers,
      totalCases,
      totalOpenings,
      totalRevenue: totalRevenue || 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
};

exports.getRevenueReport = async (req, res) => {
  try {
    const revenue = await Transaction.findAll({
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        [fn('SUM', col('amount')), 'total']
      ],
      where: {
        type: 'deposit',
        status: 'completed',
        createdAt: { [Op.gte]: fn('NOW', '-30 days') }
      },
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']]
    });

    res.json(revenue);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch revenue report' });
  }
};
