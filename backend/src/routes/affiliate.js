const express = require('express');
const router = express.Router();
const affiliateController = require('../controllers/affiliateController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/generate-code', isAuthenticated, affiliateController.generateCode);
router.post('/claim/:code', isAuthenticated, affiliateController.claimAffiliate);
router.get('/stats', isAuthenticated, affiliateController.getAffiliateStats);
router.post('/withdraw', isAuthenticated, affiliateController.withdrawCommission);

module.exports = router;
