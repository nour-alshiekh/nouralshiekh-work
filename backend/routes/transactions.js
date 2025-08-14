const express = require('express');
const { body } = require('express-validator');
const { 
  transferMoney, 
  getTransactionHistory, 
  depositMoney, 
  withdrawMoney 
} = require('../controllers/transactionController');
const { requireAuth, requireAdmin } = require('../middleware/sessionAuth');
const router = express.Router();

// Validation middleware
const transferValidation = [
  body('receiverEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid receiver email'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('pin')
    .isLength({ min: 4, max: 4 })
    .isNumeric()
    .withMessage('PIN must be exactly 4 digits')
];

const depositWithdrawValidation = [
  body('userEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid user email'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0')
];

// Routes
router.post('/transfer', requireAuth, transferValidation, transferMoney);
router.get('/history', requireAuth, getTransactionHistory);
router.post('/deposit', requireAuth, requireAdmin, depositWithdrawValidation, depositMoney);
router.post('/withdraw', requireAuth, requireAdmin, depositWithdrawValidation, withdrawMoney);

module.exports = router;

