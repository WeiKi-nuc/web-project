const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticateJWT } = require('../middleware/auth');

router.post('/deposit', authenticateJWT, paymentController.createDeposit);
router.get('/history', authenticateJWT, paymentController.getPaymentHistory);
router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
