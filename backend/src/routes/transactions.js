const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, transactionController.getTransactions);
router.post('/deposit', isAuthenticated, transactionController.initiateDeposit);
router.post('/deposit/callback', transactionController.depositCallback);
router.get('/withdrawals', isAuthenticated, transactionController.getWithdrawals);
router.post('/withdraw', isAuthenticated, transactionController.requestWithdrawal);

module.exports = router;
