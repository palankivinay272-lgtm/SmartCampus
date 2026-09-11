# 🏫 Smart Campus AI - Automated Campus Issue & Management System

Smart Campus AI is an end-to-end smart campus administration and complaint-tracking system. It connects students and campus administrators in real-time to streamline issue submission, tracking, analytics, and resolution.

![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JavaScript-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-lightgrey)
![Database](https://img.shields.io/badge/Database-MongoDB%20%2F%20Firebase-green)
![Auth](https://img.shields.io/badge/Auth-JWT%20%26%20RBAC-red)

---

## ✨ Features

- 📑 **Drag-and-Drop Complaint Portal**: Submit detailed complaints with multi-file attachment support (Images & PDFs up to 5MB with Base64 encoding).
- 📊 **Admin Analytics Dashboard**: Department performance metrics, resolution time tracking, category resolution rates, and automated CSV/JSON data exports.
- ⚡ **Real-Time WebSocket Updates**: Live complaint status changes and instant notifications with built-in auto-reconnection logic.
- 📧 **Automated Email Notifications**: Seamless EmailJS integration sending automated receipts, status alerts, and resolution notices.
- 🔐 **Role-Based Access Control (RBAC)**: Secure JWT-authenticated portals with separate student and administrator views.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), WebSockets API, EmailJS
- **Backend**: Node.js, Express.js REST API
- **Database**: MongoDB (Mongoose) / Firebase
- **Security & Authentication**: JSON Web Tokens (JWT), bcrypt password hashing

---

## 📁 Project Structure

```text
SmartCampus/
└── smart-campus-ai/
    ├── admin-dashboard.html     # Administrator analytics & resolution panel
    ├── student-dashboard.html   # Student portal & active complaints view
    ├── submit-complaint.html    # Drag-and-drop issue submission form
    ├── track-complaints.html   # Real-time complaint tracking interface
    ├── notifications.html      # Notifications feed
    ├── login.html               # Authentication gateway
    ├── FIREBASE_SETUP.md        # Firebase configuration guide
    ├── SETUP_GUIDE.md           # Full setup & environment guide
    ├── css/                     # Application stylesheets
    ├── js/                      # Frontend JavaScript modules & WebSocket logic
    └── server/                  # Node.js / Express backend server & MongoDB models
```

---

## 🚀 Quick Start & Setup

### 1. Prerequisites
- Node.js (v14+)
- MongoDB (Local or MongoDB Atlas) or Firebase account

### 2. Frontend Setup
```bash
cd smart-campus-ai
npx -y serve . -p 3000
```
Open `http://localhost:3000` in your web browser.

### 3. Backend Setup
```bash
cd smart-campus-ai/server
npm install
cp .env.example .env   # Configure MONGODB_URI and JWT_SECRET
npm run dev
```

---

## 🤝 Contributing

Contributions and feature requests are welcome! Check out the [issues page](https://github.com/palankivinay272-lgtm/SmartCampus/issues).

---

## 👤 Authors & Maintainers

- GitHub: [@palankivinay272-lgtm](https://github.com/palankivinay272-lgtm)
- GitHub: [@Teja-vardhan67](https://github.com/Teja-vardhan67)
