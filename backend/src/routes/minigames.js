const express = require('express');
const router = express.Router();
const minigameController = require('../controllers/minigameController');
const { isAuthenticated, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, minigameController.getAllGames);
router.get('/:id', optionalAuth, minigameController.getGameById);
router.post('/coinflip/play', isAuthenticated, minigameController.playCoinflip);
router.post('/crash/join', isAuthenticated, minigameController.joinCrash);
router.post('/crash/cashout', isAuthenticated, minigameController.crashCashout);
router.get('/crash/history', optionalAuth, minigameController.getCrashHistory);
router.post('/jackpot/join', isAuthenticated, minigameController.joinJackpot);
router.get('/jackpot/current', optionalAuth, minigameController.getCurrentJackpot);

module.exports = router;
