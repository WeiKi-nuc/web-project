const express = require('express');
const router = express.Router();
const miniGameController = require('../controllers/miniGameController');
const { authenticate } = require('../middleware/auth');

// Coinflip
router.get('/coinflip', miniGameController.getCoinflipGames);
router.post('/coinflip/create', authenticate, miniGameController.createCoinflip);
router.post('/coinflip/:id/join', authenticate, miniGameController.joinCoinflip);

// Jackpot
router.get('/jackpot', miniGameController.getJackpotStatus);
router.post('/jackpot/join', authenticate, miniGameController.joinJackpot);
router.get('/jackpot/history', miniGameController.getJackpotHistory);

// Roulette
router.get('/roulette', miniGameController.getRouletteStatus);
router.post('/roulette/bet', authenticate, miniGameController.placeRouletteBet);
router.get('/roulette/history', miniGameController.getRouletteHistory);

// Crash
router.get('/crash', miniGameController.getCrashStatus);
router.post('/crash/bet', authenticate, miniGameController.placeCrashBet);
router.post('/crash/cashout', authenticate, miniGameController.cashoutCrash);

module.exports = router;
