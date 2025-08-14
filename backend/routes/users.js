const express = require('express');
const { body } = require('express-validator');
const { 
  getUserBalance, 
  getUserProfile, 
  updateUserRole 
} = require('../controllers/userController');
const { requireAuth, requireAdmin } = require('../middleware/sessionAuth');
const router = express.Router();

// Validation middleware
const updateRoleValidation = [
  body('role')
    .isIn(['admin', 'user'])
    .withMessage('Role must be either admin or user')
];

// Routes
router.get('/balance', requireAuth, getUserBalance);
router.get('/profile', requireAuth, getUserProfile);
router.patch('/:userId/role', requireAuth, requireAdmin, updateRoleValidation, updateUserRole);

module.exports = router;

