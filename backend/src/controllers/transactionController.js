const db = require('../db/connection');
const logger = require('../utils/logger');

const getTransactions = async (req, res) => {
  try {
    const { type, limit = 50, offset = 0 } = req.query;
    
    let query = 'SELECT * FROM transactions WHERE user_id = $1';
    const params = [req.user.userId];
    
    if (type) {
      params.push(type);
      query += ` AND type = $${params.length}`;
    }
    
    params.push(limit, offset);
    query += ` ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    
    const result = await db.query(query, params);
    res.json({ transactions: result.rows });
  } catch (error) {
    logger.error('Get transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const initiateDeposit = async (req, res) => {
  try {
    const { amount, method } = req.body;
    
    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Invalid deposit amount' });
    }

    const depositResult = await db.query(
      `INSERT INTO transactions (user_id, type, amount, description)
       VALUES ($1, 'deposit', $2, $3) RETURNING *`,
      [req.user.userId, amount, `Deposit via ${method}`]
    );

    res.json({
      success: true,
      transaction: depositResult.rows[0],
      paymentUrl: `https://payment-gateway.example.com/pay/${depositResult.rows[0].id}`
    });
  } catch (error) {
    logger.error('Initiate deposit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const depositCallback = async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');
    
    const { transactionId, status } = req.body;
    
    const transactionResult = await client.query(
      'SELECT * FROM transactions WHERE id = $1 FOR UPDATE',
      [transactionId]
    );

    if (transactionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (status === 'completed') {
      await client.query(
        'UPDATE users SET balance = balance + $1 WHERE id = $2',
        [transactionResult.rows[0].amount, transactionResult.rows[0].user_id]
      );

      const balanceResult = await client.query(
        'SELECT balance FROM users WHERE id = $1',
        [transactionResult.rows[0].user_id]
      );

      await client.query(
        'UPDATE transactions SET balance_after = $1 WHERE id = $2',
        [balanceResult.rows[0].balance, transactionId]
      );
    }

    await client.query('COMMIT');
    res.json({ success: true });
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Deposit callback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const getWithdrawals = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.userId]
    );

    res.json({ withdrawals: result.rows });
  } catch (error) {
    logger.error('Get withdrawals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const requestWithdrawal = async (req, res) => {
  try {
    const { amount, tradeUrl } = req.body;
    
    const userResult = await db.query(
      'SELECT balance FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (userResult.rows[0].balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const withdrawalResult = await db.query(
      `INSERT INTO withdrawals (user_id, amount, trade_url, status)
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [req.user.userId, amount, tradeUrl]
    );

    res.json({
      success: true,
      withdrawal: withdrawalResult.rows[0]
    });
  } catch (error) {
    logger.error('Request withdrawal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getTransactions,
  initiateDeposit,
  depositCallback,
  getWithdrawals,
  requestWithdrawal
};
