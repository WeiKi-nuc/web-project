const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { isAuthenticated, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, caseController.getAllCases);
router.get('/categories', caseController.getCategories);
router.get('/:slug', optionalAuth, caseController.getCaseBySlug);
router.get('/:slug/items', caseController.getCaseItems);
router.post('/:id/open', isAuthenticated, caseController.openCase);
router.get('/recent-drops', caseController.getRecentDrops);

module.exports = router;
