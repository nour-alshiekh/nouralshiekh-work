const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Transaction = require('./models/Transaction');
const connectDB = require('./config/database');

// بيانات المستخدمين الوهميين مع رصيد افتراضي مليون ليرة سورية
const dummyUsers = [
  {
    fullName: 'أحمد محمد',
    email: 'ahmed@test.com',
    password: '123456',
    pin: '1234',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'user'
  },
  {
    fullName: 'فاطمة علي',
    email: 'fatima@test.com',
    password: '123456',
    pin: '5678',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'user'
  },
  {
    fullName: 'محمد سعد',
    email: 'mohammed@test.com',
    password: '123456',
    pin: '9876',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'user'
  },
  {
    fullName: 'نورا أحمد',
    email: 'nour@test.com',
    password: '123456',
    pin: '4321',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'user'
  },
  {
    fullName: 'خالد عبدالله',
    email: 'khalid@test.com',
    password: '123456',
    pin: '1111',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'user'
  },
  {
    fullName: 'مدير النظام',
    email: 'admin@test.com',
    password: 'admin123',
    pin: '0000',
    balance: 1000000, // مليون ليرة سورية
    isEmailVerified: true,
    role: 'admin'
  }
];

const seedDatabase = async () => {
  try {
    // الاتصال بقاعدة البيانات
    await connectDB();
    console.log('تم الاتصال بقاعدة البيانات بنجاح');

    // حذف البيانات الموجودة
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log('تم حذف البيانات الموجودة');

    // إنشاء المستخدمين الوهميين
    const createdUsers = [];
    for (const userData of dummyUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`تم إنشاء المستخدم: ${user.fullName} - ${user.email} (${user.role})`);
    }

    // إنشاء بعض المعاملات الوهمية
    const sampleTransactions = [
      {
        senderId: createdUsers[0]._id,
        receiverId: createdUsers[1]._id,
        performedByUserId: createdUsers[0]._id,
        amount: 50000,
        type: 'transfer',
        status: 'completed',
        description: 'تحويل أموال'
      },
      {
        senderId: createdUsers[1]._id,
        receiverId: createdUsers[2]._id,
        performedByUserId: createdUsers[1]._id,
        amount: 30000,
        type: 'transfer',
        status: 'completed',
        description: 'دفع فاتورة'
      },
      {
        senderId: createdUsers[2]._id,
        receiverId: createdUsers[0]._id,
        performedByUserId: createdUsers[2]._id,
        amount: 100000,
        type: 'transfer',
        status: 'completed',
        description: 'إرجاع مبلغ'
      },
      {
        senderId: createdUsers[3]._id,
        receiverId: createdUsers[4]._id,
        performedByUserId: createdUsers[3]._id,
        amount: 25000,
        type: 'transfer',
        status: 'completed',
        description: 'تحويل عائلي'
      }
    ];

    for (const transactionData of sampleTransactions) {
      const transaction = new Transaction(transactionData);
      await transaction.save();
      console.log(`تم إنشاء معاملة: ${transaction.amount.toLocaleString()} ليرة سورية`);
    }

    console.log('\n=== تم إنشاء البيانات الوهمية بنجاح ===');
    console.log('\nالحسابات المتاحة:');
    createdUsers.forEach((user, index) => {
      console.log(`${index + 1}. الاسم: ${user.fullName}`);
      console.log(`   البريد الإلكتروني: ${user.email}`);
      console.log(`   كلمة المرور: ${dummyUsers[index].password}`);
      console.log(`   الرقم السري: ${dummyUsers[index].pin}`);
      console.log(`   الرصيد: ${user.balance.toLocaleString()} ليرة سورية`);
      console.log(`   الدور: ${user.role === 'admin' ? 'مدير' : 'مستخدم عادي'}`);
      console.log('   ---');
    });

    console.log('\n📝 ملاحظة: جميع المستخدمين يبدؤون برصيد افتراضي قدره مليون ليرة سورية');
    console.log('🔑 حساب المدير: admin@test.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('خطأ في إنشاء البيانات الوهمية:', error);
    process.exit(1);
  }
};

// تشغيل البرنامج
seedDatabase();

