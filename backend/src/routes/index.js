const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const caseRoutes = require('./cases');
const inventoryRoutes = require('./inventory');
const paymentRoutes = require('./payments');
const userRoutes = require('./users');
const chatRoutes = require('./chat');
const adminRoutes = require('./admin');

router.use('/auth', authRoutes);
router.use('/cases', caseRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/payments', paymentRoutes);
router.use('/users', userRoutes);
router.use('/chat', chatRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
