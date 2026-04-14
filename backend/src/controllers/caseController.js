const { Case, Item, Opening, InventoryItem, User } = require('../models');
const probabilityService = require('../services/probabilityService');
const { Op } = require('sequelize');

exports.getAllCases = async (req, res) => {
  try {
    const { category, sort, limit = 20, page = 1 } = req.query;
    const where = { isActive: true };
    
    if (category) where.category = category;
    
    const cases = await Case.findAndCountAll({
      where,
      include: [{ model: Item, attributes: ['id', 'name', 'rarity', 'price', 'image'] }],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      data: cases.rows,
      total: cases.count,
      page: parseInt(page),
      totalPages: Math.ceil(cases.count / limit)
    });
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({ error: 'Failed to fetch cases' });
  }
};

exports.getCaseById = async (req, res) => {
  try {
    const caseItem = await Case.findByPk(req.params.id, {
      include: [{ model: Item }]
    });
    
    if (!caseItem) {
      return res.status(404).json({ error: 'Case not found' });
    }

    res.json(caseItem);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch case' });
  }
};

exports.openCase = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const caseItem = await Case.findByPk(id, { include: [Item] });
    if (!caseItem) {
      return res.status(404).json({ error: 'Case not found' });
    }

    if (req.user.balance < caseItem.price) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const wonItem = probabilityService.selectItemByRarity(caseItem.items);
    const wear = probabilityService.generateWear();
    const floatValue = probabilityService.generateFloatValue(wear);

    const opening = await Opening.create({
      userId,
      caseId: caseItem.id,
      itemId: wonItem.id,
      value: wonItem.price
    });

    await InventoryItem.create({
      userId,
      itemId: wonItem.id,
      status: 'available'
    });

    await User.decrement('balance', { 
      by: caseItem.price, 
      where: { id: userId } 
    });
    await Case.increment('totalOpenings', { 
      by: 1, 
      where: { id: caseItem.id } 
    );

    const updatedUser = await User.findByPk(userId);

    const broadcastData = {
      id: opening.id,
      user: {
        id: userId,
        username: req.user.username,
        avatar: req.user.avatar
      },
      case: {
        id: caseItem.id,
        name: caseItem.name,
        image: caseItem.image
      },
      item: {
        id: wonItem.id,
        name: wonItem.name,
        rarity: wonItem.rarity,
        price: wonItem.price,
        image: wonItem.image,
        wear,
        floatValue
      },
      timestamp: new Date().toISOString()
    };

    req.io.emit('live-feed:new', broadcastData);

    res.json({
      openingId: opening.id,
      item: {
        ...wonItem.toJSON(),
        wear,
        floatValue
      },
      newBalance: updatedUser.balance
    });
  } catch (error) {
    console.error('Open case error:', error);
    res.status(500).json({ error: 'Failed to open case' });
  }
};

exports.getOpeningHistory = async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    
    const openings = await Opening.findAndCountAll({
      where: { userId: req.user.id },
      include: [
        { model: Case, attributes: ['id', 'name', 'image'] },
        { model: Item, attributes: ['id', 'name', 'rarity', 'image'] }
      ],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      data: openings.rows,
      total: openings.count,
      page: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch opening history' });
  }
};

exports.getLiveFeed = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    const openings = await Opening.findAll({
      where: { isPublic: true },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: Case, attributes: ['id', 'name', 'image'] },
        { model: Item, attributes: ['id', 'name', 'rarity', 'price', 'image'] }
      ],
      limit: parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.json(openings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch live feed' });
  }
};
