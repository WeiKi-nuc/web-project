const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { authenticate } = require('../middleware/auth');

// Public routes
router.get('/', caseController.getAllCases);
router.get('/featured', caseController.getFeaturedCases);
router.get('/categories', caseController.getCategories);
router.get('/:id', caseController.getCaseById);
router.get('/:id/items', caseController.getCaseItems);

// Protected routes
router.post('/:id/open', authenticate, caseController.openCase);
router.get('/history', authenticate, caseController.getUserCaseHistory);

// Admin routes
router.post('/', authenticate, caseController.createCase);
router.put('/:id', authenticate, caseController.updateCase);
router.delete('/:id', authenticate, caseController.deleteCase);

module.exports = router;
