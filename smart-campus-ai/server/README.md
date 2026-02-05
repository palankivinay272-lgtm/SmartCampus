# Smart Campus AI - Backend Server

## Setup Instructions

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the server directory:
```bash
cp .env.example .env
```

Edit `.env` and update the following:
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: A secure random string
- `PORT`: Server port (default: 5000)

### 3. MongoDB Setup

#### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address
5. Get your connection string and update `MONGODB_URI` in `.env`

#### Option B: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use `mongodb://localhost:27017/smart-campus-ai` as `MONGODB_URI`

### 4. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Complaints
- `GET /api/complaints` - Get all complaints (filtered by role)
- `POST /api/complaints` - Create new complaint
- `GET /api/complaints/:id` - Get complaint by ID
- `PATCH /api/complaints/:id/status` - Update complaint status (admin only)
- `DELETE /api/complaints/:id` - Delete complaint (admin only)

### Analytics
- `GET /api/analytics/statistics` - Get overall statistics
- `GET /api/analytics/trends?days=7` - Get trend data
- `GET /api/analytics/department-performance` - Get department metrics

### Health Check
- `GET /api/health` - Server health status

## Testing the API

Use tools like Postman or curl to test the endpoints:

```bash
# Health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"student"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Project Structure
```
server/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.middleware.js   # JWT authentication
│   └── error.middleware.js  # Error handling
├── models/
│   ├── User.js              # User schema
│   └── Complaint.js         # Complaint schema
├── routes/
│   ├── auth.routes.js       # Authentication routes
│   ├── complaint.routes.js  # Complaint CRUD routes
│   └── analytics.routes.js  # Analytics routes
├── .env.example             # Environment variables template
├── package.json             # Dependencies
└── server.js                # Main server file
```

## Notes
- All complaint routes require authentication
- Admin-only routes are protected with role-based middleware
- File attachments are stored as base64 in the database
- JWT tokens expire after 7 days (configurable in .env)
