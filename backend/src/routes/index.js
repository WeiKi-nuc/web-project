const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const caseRoutes = require('./cases');
const userRoutes = require('./users');
const inventoryRoutes = require('./inventory');
const paymentRoutes = require('./payments');
const adminRoutes = require('./admin');
const chatRoutes = require('./chat');
const miniGameRoutes = require('./minigames');

router.use('/auth', authRoutes);
router.use('/cases', caseRoutes);
router.use('/users', userRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);
router.use('/chat', chatRoutes);
router.use('/minigames', miniGameRoutes);

module.exports = router;
