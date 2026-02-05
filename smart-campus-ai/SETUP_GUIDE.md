# Smart Campus AI - Complete Setup Guide

## 🚀 Features Implemented

### ✅ 1. File Upload System
- Drag-and-drop file upload interface
- Image preview before submission
- Support for images (JPG, PNG, GIF, WebP) and PDFs
- File validation (max 5MB per file, up to 3 files)
- Base64 encoding for storage

### ✅ 2. Email Notification System
- EmailJS integration for client-side emails
- Automated notifications for:
  - Complaint submission confirmation
  - Status updates
  - Resolution notifications
- Customizable email templates

### ✅ 3. Advanced Analytics Dashboard
- Department performance metrics
- Resolution time analysis
- Category-wise resolution rates
- Time-based analytics (daily/weekly/monthly)
- CSV and JSON export functionality

### ✅ 4. Real-time Updates (WebSocket)
- Live complaint status updates
- Real-time notifications
- Connection status indicator
- Auto-reconnection logic

### ✅ 5. Backend Integration
- Node.js/Express REST API
- MongoDB database
- JWT authentication
- Role-based access control
- Secure password hashing

---

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas account)
- Modern web browser
- EmailJS account (for email notifications)

---

## 🛠️ Installation & Setup

### Part 1: Frontend Setup

1. **Navigate to project directory:**
   ```bash
   cd smart-campus-ai
   ```

2. **Serve the frontend:**
   ```bash
   npx -y serve . -p 3000
   ```

3. **Access the application:**
   Open `http://localhost:3000` in your browser

### Part 2: Backend Setup

1. **Navigate to server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file:**
   - Set `MONGODB_URI` (see MongoDB setup below)
   - Set `JWT_SECRET` to a secure random string
   - Adjust other settings as needed

5. **Start the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # OR Production mode
   npm start
   ```

### Part 3: MongoDB Setup

#### Option A: MongoDB Atlas (Recommended - Free)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Create a database user with password
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get connection string and update `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-campus-ai?retryWrites=true&w=majority
   ```

#### Option B: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. Update `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/smart-campus-ai
   ```

### Part 4: Email Notifications Setup (Optional)

1. **Sign up for EmailJS:**
   - Go to [EmailJS](https://www.emailjs.com/)
   - Create a free account (200 emails/month)

2. **Configure EmailJS:**
   - Add an email service (Gmail, Outlook, etc.)
   - Create email templates for:
     - Complaint submission
     - Status updates
     - Resolution notifications

3. **Update configuration:**
   - Open `js/email-service.js`
   - Replace placeholders with your EmailJS credentials:
     ```javascript
     config: {
       serviceId: 'your_service_id',
       publicKey: 'your_public_key',
       templates: {
         complaintSubmitted: 'template_id_1',
         statusUpdate: 'template_id_2',
         complaintResolved: 'template_id_3'
       }
     }
     ```

4. **Add EmailJS SDK:**
   Add this to your HTML files (already included):
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
   ```

---

## 🎯 Usage Guide

### For Students:

1. **Login/Register:**
   - Use the login page to create an account or sign in
   - Default demo credentials: `student1` / `password`

2. **Submit Complaint:**
   - Click "Submit Complaint"
   - Describe your issue in natural language
   - AI will automatically categorize and assign priority
   - Optionally attach images or documents
   - Submit and receive confirmation email

3. **Track Complaints:**
   - View all your complaints on the dashboard
   - Filter by status, category, or priority
   - Real-time updates when status changes

### For Administrators:

1. **Login:**
   - Use admin credentials: `admin` / `password`

2. **View Analytics:**
   - Comprehensive dashboard with charts and statistics
   - Department performance metrics
   - Resolution time analysis
   - Export data as CSV or JSON

3. **Manage Complaints:**
   - View all complaints in the system
   - Update complaint status
   - Add resolution notes
   - Filter and search complaints

---

## 🔧 Configuration Options

### File Upload Limits
Edit `js/upload-handler.js`:
```javascript
maxFileSize: 5 * 1024 * 1024, // 5MB
maxFiles: 3,
allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf']
```

### JWT Token Expiration
Edit `server/.env`:
```
JWT_EXPIRES_IN=7d
```

### WebSocket Port
Edit `server/.env`:
```
WS_PORT=8080
```

### CORS Settings
Edit `server/.env`:
```
CORS_ORIGIN=http://localhost:3000
```

---

## 📁 Project Structure

```
smart-campus-ai/
├── css/
│   ├── styles.css              # Global styles
│   ├── landing.css             # Landing page styles
│   ├── student.css             # Student interface styles
│   ├── admin.css               # Admin interface styles
│   └── connection-status.css   # Connection indicator styles
├── js/
│   ├── auth.js                 # Authentication logic
│   ├── ai-engine.js            # AI categorization engine
│   ├── complaints.js           # Complaint management
│   ├── analytics.js            # Basic analytics
│   ├── app.js                  # Utility functions
│   ├── upload-handler.js       # File upload handling
│   ├── email-service.js        # Email notifications
│   ├── advanced-analytics.js   # Advanced analytics
│   └── realtime-service.js     # WebSocket client
├── server/
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── models/
│   │   ├── User.js             # User model
│   │   └── Complaint.js        # Complaint model
│   ├── routes/
│   │   ├── auth.routes.js      # Auth endpoints
│   │   ├── complaint.routes.js # Complaint endpoints
│   │   └── analytics.routes.js # Analytics endpoints
│   ├── middleware/
│   │   ├── auth.middleware.js  # JWT verification
│   │   └── error.middleware.js # Error handling
│   ├── .env.example            # Environment template
│   ├── package.json            # Dependencies
│   ├── server.js               # Main server file
│   └── README.md               # Server documentation
├── index.html                  # Landing page
├── login.html                  # Login page
├── student-dashboard.html      # Student dashboard
├── admin-dashboard.html        # Admin dashboard
├── submit-complaint.html       # Complaint submission
└── track-complaints.html       # Complaint tracking
```

---

## 🧪 Testing

### Test File Upload:
1. Go to Submit Complaint page
2. Drag and drop an image
3. Verify preview appears
4. Submit and check if attachment is saved

### Test Email Notifications:
1. Configure EmailJS credentials
2. Submit a complaint
3. Check email inbox for confirmation
4. Update status and verify email is sent

### Test Analytics:
1. Login as admin
2. View dashboard charts
3. Click "Export CSV" or "Export JSON"
4. Verify data downloads correctly

### Test Real-time Updates:
1. Open student dashboard in one browser
2. Open admin dashboard in another
3. Update complaint status as admin
4. Verify student dashboard updates automatically

### Test Backend API:
```bash
# Health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## 🐛 Troubleshooting

### MongoDB Connection Error:
- Verify MongoDB is running
- Check connection string in `.env`
- Ensure IP is whitelisted (MongoDB Atlas)

### Email Notifications Not Working:
- Verify EmailJS credentials in `email-service.js`
- Check browser console for errors
- Ensure email templates are created in EmailJS dashboard

### File Upload Issues:
- Check file size (max 5MB)
- Verify file type is allowed
- Check browser console for errors

### Real-time Updates Not Working:
- WebSocket server is optional for demo
- Uncomment initialization code in `realtime-service.js`
- Ensure WebSocket server is running

---

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify):
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Deploy with default settings

### Backend Deployment (Heroku/Railway):
1. Push server code to GitHub
2. Create new app on Heroku/Railway
3. Add MongoDB Atlas connection string
4. Set environment variables
5. Deploy

---

## 📝 Notes

- **Demo Mode:** The application works with localStorage by default
- **Production:** Set up MongoDB and backend server for full functionality
- **Email Service:** Free tier has 200 emails/month limit
- **File Storage:** Files are stored as base64 in database (consider cloud storage for production)

---

## 🎉 Congratulations!

You now have a fully functional Smart Campus AI system with:
- ✅ File uploads with preview
- ✅ Email notifications
- ✅ Advanced analytics with export
- ✅ Real-time updates
- ✅ Full backend integration

Enjoy your enhanced campus complaint management system! 🚀
