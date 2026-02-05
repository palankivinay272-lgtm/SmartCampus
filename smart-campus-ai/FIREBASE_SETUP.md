# Firebase Setup Guide for Smart Campus AI

## Step 1: Create Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: **Smart Campus AI**
4. Click **Continue**
5. Disable Google Analytics (optional, you can enable later)
6. Click **Create project**
7. Wait for project creation, then click **Continue**

---

## Step 2: Enable Authentication

1. In the left sidebar, click **Authentication**
2. Click **Get started**
3. Go to **Sign-in method** tab
4. Click on **Email/Password**
5. Toggle **Enable** to ON
6. Click **Save**

---

## Step 3: Create Firestore Database

1. In the left sidebar, click **Firestore Database**
2. Click **Create database**
3. Select **Start in test mode** (we'll add security rules later)
4. Click **Next**
5. Choose your **Cloud Firestore location** (select closest to your region)
   - For India: `asia-south1` (Mumbai)
6. Click **Enable**
7. Wait for database creation

---

## Step 4: Enable Storage

1. In the left sidebar, click **Storage**
2. Click **Get started**
3. Select **Start in test mode**
4. Click **Next**
5. Use the same location as Firestore
6. Click **Done**

---

## Step 5: Get Firebase Configuration

1. Click the **⚙️ gear icon** next to "Project Overview" in the left sidebar
2. Click **Project settings**
3. Scroll down to **"Your apps"** section
4. Click the **Web icon** `</>` to add a web app
5. Enter app nickname: **Smart Campus AI Web**
6. **Do NOT** check "Also set up Firebase Hosting"
7. Click **Register app**
8. You'll see a code snippet with `firebaseConfig` object

---

## Step 6: Copy Your Configuration

Copy the **firebaseConfig** object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

---

## Step 7: Share Configuration with Me

**Copy and paste the entire firebaseConfig object** and share it with me.

Example format:
```
apiKey: AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
authDomain: smart-campus-ai-xxxxx.firebaseapp.com
projectId: smart-campus-ai-xxxxx
storageBucket: smart-campus-ai-xxxxx.appspot.com
messagingSenderId: 123456789012
appId: 1:123456789012:web:abcdef123456
```

---

## Important Notes

⚠️ **Security**: Your Firebase config contains public API keys. This is normal and safe for web apps. Security is enforced through Firebase Security Rules, not by hiding the config.

✅ **Test Mode**: We're starting in test mode for easy development. I'll add proper security rules after migration.

🔒 **Production**: Before deploying to real users, we'll update security rules to restrict access properly.

---

Once you provide the configuration, I'll:
1. Set up Firebase in your project
2. Migrate authentication
3. Migrate database to Firestore
4. Migrate file storage
5. Test everything
6. Deploy security rules
