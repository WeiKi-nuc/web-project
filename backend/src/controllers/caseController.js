const db = require('../db/connection');
const logger = require('../utils/logger');

const getAllCases = async (req, res) => {
  try {
    const { category, sort, limit = 50, offset = 0 } = req.query;
    
    let query = 'SELECT * FROM cases WHERE is_active = true';
    const params = [];
    
    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    
    if (sort === 'price_asc') {
      query += ' ORDER BY price ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY price DESC';
    } else if (sort === 'rtp') {
      query += ' ORDER BY rtp DESC';
    } else {
      query += ' ORDER BY created_at DESC';
    }
    
    params.push(limit, offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;
    
    const result = await db.query(query, params);
    res.json({ cases: result.rows });
  } catch (error) {
    logger.error('Get all cases error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getCaseBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const caseResult = await db.query(
      'SELECT * FROM cases WHERE slug = $1 AND is_active = true',
      [slug]
    );

    if (caseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Case not found' });
    }

    const itemsResult = await db.query(
      'SELECT * FROM case_items WHERE case_id = $1 ORDER BY probability DESC',
      [caseResult.rows[0].id]
    );

    res.json({
      case: caseResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    logger.error('Get case by slug error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getCaseItems = async (req, res) => {
  try {
    const { slug } = req.params;
    const caseResult = await db.query(
      'SELECT id FROM cases WHERE slug = $1',
      [slug]
    );

    if (caseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Case not found' });
    }

    const itemsResult = await db.query(
      'SELECT * FROM case_items WHERE case_id = $1 ORDER BY probability DESC',
      [caseResult.rows[0].id]
    );

    res.json({ items: itemsResult.rows });
  } catch (error) {
    logger.error('Get case items error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const openCase = async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');
    
    const { id } = req.params;
    const userId = req.user.userId;

    const caseResult = await client.query(
      'SELECT * FROM cases WHERE id = $1 AND is_active = true FOR UPDATE',
      [id]
    );

    if (caseResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Case not found' });
    }

    const caseData = caseResult.rows[0];
    const userResult = await client.query(
      'SELECT balance FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (userResult.rows[0].balance < caseData.price) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const itemsResult = await client.query(
      'SELECT * FROM case_items WHERE case_id = $1',
      [id]
    );

    const wonItem = selectRandomItem(itemsResult.rows);

    await client.query(
      'UPDATE users SET balance = balance - $1, total_wagered = total_wagered + $1 WHERE id = $2',
      [caseData.price, userId]
    );

    await client.query(
      `INSERT INTO user_inventory (user_id, item_name, item_image_url, rarity, value, source_case_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, wonItem.name, wonItem.image_url, wonItem.rarity, wonItem.value, id]
    );

    await client.query(
      `INSERT INTO case_openings (user_id, case_id, item_won_id, value_won, profit)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, id, wonItem.id, wonItem.value, wonItem.value - caseData.price]
    );

    await client.query(
      `INSERT INTO transactions (user_id, type, amount, balance_after, description, reference_id)
       SELECT $1, 'case_open', $2, balance, $3, $4 FROM users WHERE id = $1`,
      [userId, -caseData.price, `Opened ${caseData.name}`, id]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      item: wonItem,
      profit: wonItem.value - caseData.price,
      newBalance: userResult.rows[0].balance - caseData.price
    });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Open case error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const getRecentDrops = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const result = await db.query(
      `SELECT co.*, ci.name as item_name, ci.image_url as item_image, ci.rarity,
              u.username, u.avatar_url, c.name as case_name
       FROM case_openings co
       JOIN case_items ci ON co.item_won_id = ci.id
       JOIN users u ON co.user_id = u.id
       JOIN cases c ON co.case_id = c.id
       ORDER BY co.created_at DESC
       LIMIT $1`,
      [limit]
    );

    res.json({ drops: result.rows });
  } catch (error) {
    logger.error('Get recent drops error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getCategories = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT DISTINCT category FROM cases WHERE is_active = true ORDER BY category'
    );
    res.json({ categories: result.rows.map(r => r.category) });
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

function selectRandomItem(items) {
  const totalProbability = items.reduce((sum, item) => sum + parseFloat(item.probability), 0);
  let random = Math.random() * totalProbability;
  
  for (const item of items) {
    random -= parseFloat(item.probability);
    if (random <= 0) {
      return item;
    }
  }
  
  return items[items.length - 1];
}

module.exports = {
  getAllCases,
  getCaseBySlug,
  getCaseItems,
  openCase,
  getRecentDrops,
  getCategories
};
