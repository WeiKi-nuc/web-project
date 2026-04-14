const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

// Deposit routes
router.post('/deposit/stripe', authenticate, paymentController.stripeDeposit);
router.post('/deposit/crypto', authenticate, paymentController.cryptoDeposit);
router.post('/deposit/giftcard', authenticate, paymentController.giftCardDeposit);

// Webhook routes (no auth required)
router.post('/webhook/stripe', paymentController.stripeWebhook);
router.post('/webhook/crypto', paymentController.cryptoWebhook);

// Get payment methods
router.get('/methods', authenticate, paymentController.getPaymentMethods);
router.get('/history', authenticate, paymentController.getPaymentHistory);

module.exports = router;
