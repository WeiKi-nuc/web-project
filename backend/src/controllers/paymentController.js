const { Transaction, User } = require('../models');

exports.createDeposit = async (req, res) => {
  try {
    const { amount, method } = req.body;
    
    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Invalid deposit amount' });
    }

    const transaction = await Transaction.create({
      userId: req.user.id,
      type: 'deposit',
      amount,
      status: 'pending',
      paymentMethod: method || 'card'
    });

    res.json({
      paymentId: transaction.id,
      amount,
      message: 'Deposit initiated. This is a placeholder for real payment gateway integration point.'
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ error: 'Failed to create deposit' });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
};

exports.handleWebhook = async (req, res) => {
  try {
    const { transactionId, status, externalId } = req.body;
    
    const transaction = await Transaction.findByPk(transactionId);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (status === 'completed' && transaction.status === 'pending') {
      await transaction.update({ 
        status: 'completed',
        externalId,
        notes: JSON.stringify(req.body)
      });
      
      await User.increment('balance', {
        by: transaction.amount,
        where: { id: transaction.userId }
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

exports.processDemoDeposit = async (userId, amount => {
  const transaction = await Transaction.create({
    userId,
    type: 'deposit',
    amount,
    status: 'completed',
    paymentMethod: 'demo',
    notes: 'Demo deposit'
  });

  await User.increment('balance', { by: amount, where: { id: userId } });
  
  return transaction;
};
