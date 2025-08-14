const User = require('../models/User');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// Transfer money
const transferMoney = async (req, res) => {
  try {
    const { receiverEmail, amount, pin } = req.body;
    const senderId = req.user._id;

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Find sender and receiver
    const sender = await User.findById(senderId);
    const receiver = await User.findOne({ email: receiverEmail });

    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    if (!receiver.isActive) {
      return res.status(400).json({ message: 'Receiver account is deactivated' });
    }

    // Verify PIN
    const isPinValid = await sender.comparePin(pin);
    if (!isPinValid) {
      return res.status(400).json({ message: 'Invalid PIN' });
    }

    // Check if sender has sufficient balance
    if (sender.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Update balances
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    // Create transaction record
    const transaction = new Transaction({
      senderId,
      receiverId: receiver._id,
      amount,
      type: 'transfer',
      performedByUserId: senderId,
      description: `Transfer to ${receiver.fullName}`
    });

    await transaction.save();

    res.json({
      message: 'Transfer completed successfully',
      transaction: {
        id: transaction._id,
        amount,
        receiverName: receiver.fullName,
        date: transaction.createdAt
      },
      newBalance: sender.balance
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ message: 'Server error during transfer' });
  }
};

// Get transaction history
const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10 } = req.query;

    const transactions = await Transaction.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    })
    .populate('senderId', 'fullName email')
    .populate('receiverId', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Transaction.countDocuments({
      $or: [{ senderId: userId }, { receiverId: userId }]
    });

    const formattedTransactions = transactions.map(transaction => ({
      id: transaction._id,
      amount: transaction.amount,
      type: transaction.type,
      date: transaction.createdAt,
      sender: transaction.senderId,
      receiver: transaction.receiverId,
      description: transaction.description,
      status: transaction.status,
      isIncoming: transaction.receiverId._id.toString() === userId.toString()
    }));

    res.json({
      transactions: formattedTransactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Transaction history error:', error);
    res.status(500).json({ message: 'Server error fetching transaction history' });
  }
};

// Deposit money (admin only)
const depositMoney = async (req, res) => {
  try {
    const { userEmail, amount } = req.body;
    const adminId = req.user._id;

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Find user
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update balance
    user.balance += amount;
    await user.save();

    // Create transaction record
    const transaction = new Transaction({
      senderId: adminId,
      receiverId: user._id,
      amount,
      type: 'deposit',
      performedByUserId: adminId,
      description: `Deposit by admin`
    });

    await transaction.save();

    res.json({
      message: 'Deposit completed successfully',
      transaction: {
        id: transaction._id,
        amount,
        userName: user.fullName,
        date: transaction.createdAt
      },
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ message: 'Server error during deposit' });
  }
};

// Withdraw money (admin only)
const withdrawMoney = async (req, res) => {
  try {
    const { userEmail, amount } = req.body;
    const adminId = req.user._id;

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Find user
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has sufficient balance
    if (user.balance < amount) {
      return res.status(400).json({ message: 'User has insufficient balance' });
    }

    // Update balance
    user.balance -= amount;
    await user.save();

    // Create transaction record
    const transaction = new Transaction({
      senderId: user._id,
      receiverId: adminId,
      amount,
      type: 'withdraw',
      performedByUserId: adminId,
      description: `Withdrawal by admin`
    });

    await transaction.save();

    res.json({
      message: 'Withdrawal completed successfully',
      transaction: {
        id: transaction._id,
        amount,
        userName: user.fullName,
        date: transaction.createdAt
      },
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ message: 'Server error during withdrawal' });
  }
};

module.exports = { transferMoney, getTransactionHistory, depositMoney, withdrawMoney };

