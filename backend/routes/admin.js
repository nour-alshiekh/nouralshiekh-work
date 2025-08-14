const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/sessionAuth');
const {
  getAllUsers,
  getAllTransactions,
  toggleUserStatus,
  getDailyReport,
  getSystemStats
} = require('../controllers/adminController');

const router = express.Router();

// Apply authentication and admin middleware to all routes
router.use(requireAuth);
router.use(requireAdmin);

// Admin routes
router.get('/users', getAllUsers);
router.get('/transactions', getAllTransactions);
router.put('/users/:userId/toggle-status', toggleUserStatus);
router.get('/reports/daily', getDailyReport);
router.get('/stats', getSystemStats);

module.exports = router;

