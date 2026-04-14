const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { authenticateJWT } = require('../middleware/auth');

router.get('/', caseController.getAllCases);
router.get('/live-feed', caseController.getLiveFeed);
router.get('/openings', authenticateJWT, caseController.getOpeningHistory);
router.get('/:id', caseController.getCaseById);
router.post('/:id/open', authenticateJWT, caseController.openCase);

module.exports = router;
