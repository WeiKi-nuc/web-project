const db = require('../db/connection');
const logger = require('../utils/logger');

const getInventory = async (req, res) => {
  try {
    const { status = 'available', limit = 50, offset = 0 } = req.query;
    
    const result = await db.query(
      `SELECT * FROM user_inventory 
       WHERE user_id = $1 AND status = $2
       ORDER BY created_at DESC
       LIMIT $3 OFFSET $4`,
      [req.user.userId, status, limit, offset]
    );

    const valueResult = await db.query(
      `SELECT COALESCE(SUM(value), 0) as total_value
       FROM user_inventory WHERE user_id = $1 AND status = 'available'`,
      [req.user.userId]
    );

    res.json({
      inventory: result.rows,
      totalValue: valueResult.rows[0].total_value
    });
  } catch (error) {
    logger.error('Get inventory error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const sellItem = async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');
    
    const { itemId } = req.params;
    const userId = req.user.userId;

    const itemResult = await client.query(
      'SELECT * FROM user_inventory WHERE id = $1 AND user_id = $2 AND status = $3 FOR UPDATE',
      [itemId, userId, 'available']
    );

    if (itemResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Item not found or not available' });
    }

    const item = itemResult.rows[0];

    await client.query(
      'UPDATE user_inventory SET status = $1 WHERE id = $2',
      ['sold', itemId]
    );

    await client.query(
      'UPDATE users SET balance = balance + $1 WHERE id = $2',
      [item.value, userId]
    );

    const balanceResult = await client.query(
      'SELECT balance FROM users WHERE id = $1',
      [userId]
    );

    await client.query(
      `INSERT INTO transactions (user_id, type, amount, balance_after, description)
       VALUES ($1, 'sell_item', $2, $3, $4)`,
      [userId, item.value, balanceResult.rows[0].balance, `Sold ${item.item_name}`]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      soldValue: item.value,
      newBalance: balanceResult.rows[0].balance
    });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Sell item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const withdrawItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.userId;

    const itemResult = await db.query(
      'SELECT * FROM user_inventory WHERE id = $1 AND user_id = $2 AND status = $3',
      [itemId, userId, 'available']
    );

    if (itemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found or not available' });
    }

    const withdrawalResult = await db.query(
      `INSERT INTO withdrawals (user_id, amount, status)
       VALUES ($1, $2, 'pending') RETURNING *`,
      [userId, itemResult.rows[0].value]
    );

    await db.query(
      'UPDATE user_inventory SET status = $1 WHERE id = $2',
      ['withdrawing', itemId]
    );

    res.json({
      success: true,
      withdrawal: withdrawalResult.rows[0]
    });
  } catch (error) {
    logger.error('Withdraw item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getInventoryValue = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT COUNT(*) as item_count, COALESCE(SUM(value), 0) as total_value
       FROM user_inventory WHERE user_id = $1 AND status = 'available'`,
      [req.user.userId]
    );

    res.json({ value: result.rows[0] });
  } catch (error) {
    logger.error('Get inventory value error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getInventory,
  sellItem,
  withdrawItem,
  getInventoryValue
};
