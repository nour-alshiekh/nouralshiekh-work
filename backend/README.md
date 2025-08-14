# Flutter Express Backend

Backend API for Flutter Express Money Transfer Application built with Node.js, Express.js, and MongoDB.

## Features

- User authentication (register, login, email verification)
- Money transfer between users
- Transaction history
- Admin panel for user management
- Deposit and withdrawal operations (admin only)
- JWT-based authentication
- Email verification system

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Gmail account for email service (optional)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with the following variables:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/flutter_express_db
JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_secure
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify-email/:token` - Verify email

### Users
- `GET /api/users/balance` - Get user balance
- `GET /api/users/profile` - Get user profile
- `GET /api/users/all` - Get all users (admin only)
- `PATCH /api/users/:userId/toggle-active` - Toggle user active status (admin only)
- `PATCH /api/users/:userId/role` - Update user role (admin only)

### Transactions
- `POST /api/transactions/transfer` - Transfer money
- `GET /api/transactions/history` - Get transaction history
- `POST /api/transactions/deposit` - Deposit money (admin only)
- `POST /api/transactions/withdraw` - Withdraw money (admin only)

### Health Check
- `GET /api/health` - Server health check

## Database Schema

### User Model
- fullName: String (required)
- email: String (required, unique)
- password: String (required, hashed)
- pin: String (required, 4 digits, hashed)
- balance: Number (default: 0)
- role: String (admin/normal, default: normal)
- isActive: Boolean (default: true)
- isEmailVerified: Boolean (default: false)

### Transaction Model
- senderId: ObjectId (ref: User)
- receiverId: ObjectId (ref: User)
- amount: Number (required)
- type: String (transfer/deposit/withdraw)
- performedByUserId: ObjectId (ref: User)
- description: String
- status: String (pending/completed/failed)

## Security Features

- Password hashing with bcrypt
- PIN hashing with bcrypt
- JWT token authentication
- Input validation with express-validator
- CORS enabled
- Database transactions for money transfers

## Error Handling

The API includes comprehensive error handling for:
- Validation errors
- Authentication errors
- Database errors
- Business logic errors (insufficient balance, etc.)

## Testing

Use the provided Postman collection to test all API endpoints.

