const crypto = require('crypto');
const User = require('../models/User');
const { sendVerificationEmail } = require('../utils/emailService');

// Register user
const register = async (req, res) => {
  try {
    const { fullName, email, password, pin } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'مستخدم موجود بالفعل بهذا البريد الإلكتروني' 
      });
    }

    // Create new user with default balance of 1,000,000 SYP
    const user = new User({
      fullName,
      email,
      password,
      pin,
      balance: 1000000, // مليون ليرة سورية كرصيد افتراضي
      isEmailVerified: true // تجاهل تأكيد البريد الإلكتروني كما هو مطلوب
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'تم تسجيل المستخدم بنجاح',
      userId: user._id
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: 'خطأ في الخادم أثناء التسجيل' 
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ 
        success: false,
        message: 'بيانات الدخول غير صحيحة' 
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(400).json({ 
        success: false,
        message: 'الحساب معطل' 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ 
        success: false,
        message: 'بيانات الدخول غير صحيحة' 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Store user in session
    req.session.userId = user._id;
    req.session.userRole = user.role;

    res.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        balance: user.balance,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'خطأ في الخادم أثناء تسجيل الدخول' 
    });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ 
          success: false,
          message: 'خطأ أثناء تسجيل الخروج' 
        });
      }
      res.clearCookie('connect.sid');
      res.json({ 
        success: true,
        message: 'تم تسجيل الخروج بنجاح' 
      });
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false,
      message: 'خطأ في الخادم أثناء تسجيل الخروج' 
    });
  }
};

// Check authentication status
const checkAuth = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ 
        success: false,
        message: 'غير مصرح' 
      });
    }

    const user = await User.findById(req.session.userId).select('-password');
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'المستخدم غير موجود' 
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        balance: user.balance,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(500).json({ 
      success: false,
      message: 'خطأ في الخادم' 
    });
  }
};

module.exports = { register, login, logout, checkAuth };

