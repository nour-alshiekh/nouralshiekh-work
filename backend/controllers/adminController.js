const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Get all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      users: users.map(user => ({
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        balance: user.balance,
        role: user.role,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }))
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في الخادم أثناء جلب المستخدمين'
    });
  }
};

// Get all transactions (Admin only)
const getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, type, startDate, endDate } = req.query;
    
    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(filter);

    res.json({
      success: true,
      transactions: transactions.map(transaction => ({
        id: transaction._id,
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        description: transaction.description,
        sender: transaction.senderId ? {
          id: transaction.senderId._id,
          fullName: transaction.senderId.fullName,
          email: transaction.senderId.email
        } : null,
        receiver: transaction.receiverId ? {
          id: transaction.receiverId._id,
          fullName: transaction.receiverId.fullName,
          email: transaction.receiverId.email
        } : null,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTransactions: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في الخادم أثناء جلب المعاملات'
    });
  }
};

// Toggle user active status (Admin only)
const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن تعطيل حسابك الخاص'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `تم ${user.isActive ? 'تفعيل' : 'تعطيل'} المستخدم بنجاح`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في الخادم أثناء تغيير حالة المستخدم'
    });
  }
};

// Get daily financial report (Admin only)
const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    
    // Set start and end of the day
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get transactions for the day
    const dailyTransactions = await Transaction.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      status: 'completed'
    }).populate('senderId receiverId', 'fullName email');

    // Calculate statistics
    const totalTransactions = dailyTransactions.length;
    const totalVolume = dailyTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const averageTransaction = totalTransactions > 0 ? totalVolume / totalTransactions : 0;

    // Group by transaction type
    const transactionsByType = dailyTransactions.reduce((acc, transaction) => {
      if (!acc[transaction.type]) {
        acc[transaction.type] = { count: 0, volume: 0 };
      }
      acc[transaction.type].count++;
      acc[transaction.type].volume += transaction.amount;
      return acc;
    }, {});

    // Get hourly distribution
    const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
      const hourStart = new Date(startOfDay);
      hourStart.setHours(hour);
      const hourEnd = new Date(startOfDay);
      hourEnd.setHours(hour + 1);

      const hourTransactions = dailyTransactions.filter(transaction => 
        transaction.createdAt >= hourStart && transaction.createdAt < hourEnd
      );

      return {
        hour,
        count: hourTransactions.length,
        volume: hourTransactions.reduce((sum, t) => sum + t.amount, 0)
      };
    });

    // Get top users by transaction volume
    const userStats = {};
    dailyTransactions.forEach(transaction => {
      if (transaction.senderId) {
        const userId = transaction.senderId._id.toString();
        if (!userStats[userId]) {
          userStats[userId] = {
            user: transaction.senderId,
            sentCount: 0,
            sentVolume: 0,
            receivedCount: 0,
            receivedVolume: 0
          };
        }
        userStats[userId].sentCount++;
        userStats[userId].sentVolume += transaction.amount;
      }

      if (transaction.receiverId) {
        const userId = transaction.receiverId._id.toString();
        if (!userStats[userId]) {
          userStats[userId] = {
            user: transaction.receiverId,
            sentCount: 0,
            sentVolume: 0,
            receivedCount: 0,
            receivedVolume: 0
          };
        }
        userStats[userId].receivedCount++;
        userStats[userId].receivedVolume += transaction.amount;
      }
    });

    const topUsers = Object.values(userStats)
      .map(stat => ({
        user: {
          id: stat.user._id,
          fullName: stat.user.fullName,
          email: stat.user.email
        },
        totalTransactions: stat.sentCount + stat.receivedCount,
        totalVolume: stat.sentVolume + stat.receivedVolume,
        sentCount: stat.sentCount,
        sentVolume: stat.sentVolume,
        receivedCount: stat.receivedCount,
        receivedVolume: stat.receivedVolume
      }))
      .sort((a, b) => b.totalVolume - a.totalVolume)
      .slice(0, 10);

    res.json({
      success: true,
      report: {
        date: targetDate.toISOString().split('T')[0],
        summary: {
          totalTransactions,
          totalVolume,
          averageTransaction: Math.round(averageTransaction),
          currency: 'SYP'
        },
        transactionsByType,
        hourlyDistribution,
        topUsers,
        recentTransactions: dailyTransactions.slice(0, 10).map(transaction => ({
          id: transaction._id,
          amount: transaction.amount,
          type: transaction.type,
          sender: transaction.senderId ? {
            fullName: transaction.senderId.fullName,
            email: transaction.senderId.email
          } : null,
          receiver: transaction.receiverId ? {
            fullName: transaction.receiverId.fullName,
            email: transaction.receiverId.email
          } : null,
          createdAt: transaction.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Get daily report error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في الخادم أثناء إنشاء التقرير اليومي'
    });
  }
};

// Get system statistics (Admin only)
const getSystemStats = async (req, res) => {
  try {
    // Get total users
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = totalUsers - activeUsers;

    // Get total transactions
    const totalTransactions = await Transaction.countDocuments();
    const completedTransactions = await Transaction.countDocuments({ status: 'completed' });
    const pendingTransactions = await Transaction.countDocuments({ status: 'pending' });
    const failedTransactions = await Transaction.countDocuments({ status: 'failed' });

    // Get total balance in system
    const users = await User.find({}, 'balance');
    const totalSystemBalance = users.reduce((sum, user) => sum + user.balance, 0);

    // Get transaction volume
    const completedTransactionsList = await Transaction.find({ status: 'completed' });
    const totalVolume = completedTransactionsList.reduce((sum, transaction) => sum + transaction.amount, 0);

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentTransactions = await Transaction.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
      status: 'completed'
    });

    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    res.json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers
        },
        transactions: {
          total: totalTransactions,
          completed: completedTransactions,
          pending: pendingTransactions,
          failed: failedTransactions
        },
        financial: {
          totalSystemBalance,
          totalVolume,
          currency: 'SYP'
        },
        recentActivity: {
          transactionsLast7Days: recentTransactions,
          newUsersLast7Days: recentUsers
        }
      }
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في الخادم أثناء جلب إحصائيات النظام'
    });
  }
};

module.exports = {
  getAllUsers,
  getAllTransactions,
  toggleUserStatus,
  getDailyReport,
  getSystemStats
};

