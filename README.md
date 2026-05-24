# Web Assignment 04 — Role-Based Secure Web Application

**University of Lahore · BSCS Spring 2026 · Web Engineering**

Extension of Assignment 03: React + Firebase Firestore CRUD app upgraded with Authentication, Role-Based Routing, and Real-Time Chat.

---

## Live URL
> _Add your hosted URL here after deployment_

## GitHub Repository
> _Add your GitHub repo link here_

---

## Features Implemented

| Task | What's done |
|------|-------------|
| Task 1 | Firebase Auth — Email/Password Sign Up, Sign In, Google Sign-In, Sign Out, Reset Password, Delete Account |
| Task 2 | Firestore `users` collection — stores `role`, `displayName`, `email`, `createdAt`; no duplicates |
| Task 3 | Protected Routes — `/admin` admin-only, all CRUD routes auth-only, redirects for unauthorized access |
| Task 4 | Secure CRUD — Admin sees/edits all items; Users see/edit only their own |
| Task 5 | Real-Time 1-to-1 Chat — Firestore `onSnapshot`, sorted chat history, instant delivery |
| Task 6 | Deploy to Firebase Hosting or Vercel |
| Task 7 | GitHub repo with README and folder structure |

---

## Setup Instructions

### 1. Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a project → Add a Web App → copy config
3. Enable **Firestore Database** (test mode)
4. Enable **Authentication** → Email/Password ✓ + Google ✓
5. (Optional) Enable **Firebase Hosting**

### 2. Add Firebase Config

Open `src/firebase/config.js` and replace placeholders:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### 3. Give Yourself Admin Role

After registering your account:
- Firebase Console → Firestore → `users` collection → your document
- Change `role: "user"` → `role: "admin"`

### 4. Recommended Firestore Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      allow read: if request.auth != null
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    match /items/{itemId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null
        && (resource.data.createdBy == request.auth.uid
          || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    match /chats/{chatId}/messages/{msgId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5. Install & Run

```bash
npm install
npm run dev
```

### 6. Deploy

**Vercel (easiest):**
```bash
npm run build
npx vercel --prod
```

**Firebase Hosting:**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # set public dir to: dist, SPA: yes
npm run build
firebase deploy
```

---

## Project Structure

```
src/
├── firebase/
│   └── config.js              # Firebase init (Auth + Firestore + GoogleProvider)
├── context/
│   └── AuthContext.jsx        # Global auth state, signUp, signIn, Google, logout, etc.
├── components/
│   ├── Navbar.jsx             # Auth-aware navigation
│   ├── ProtectedRoute.jsx     # Route guard (requireAdmin flag)
│   └── Toast.jsx              # Notification toast
├── pages/
│   ├── auth/
│   │   ├── Login.jsx          # Sign in + forgot password
│   │   ├── Register.jsx       # Sign up + Google sign-in
│   │   └── Auth.css
│   ├── user/
│   │   ├── UserDashboard.jsx  # Stats, account info, delete account
│   │   └── Dashboard.css
│   ├── admin/
│   │   └── AdminDashboard.jsx # User management table, role switcher, analytics
│   ├── chat/
│   │   ├── Chat.jsx           # Real-time 1-to-1 chat with Firestore
│   │   └── Chat.css
│   ├── Home.jsx               # Landing page
│   ├── AllItems.jsx           # Role-aware item list (admin=all, user=own)
│   ├── CreateItem.jsx         # Create with createdBy + ownerEmail
│   ├── EditItem.jsx           # Edit with ownership check
│   ├── ViewItem.jsx           # View with conditional edit/delete
│   ├── AllItems.css
│   ├── Form.css
│   ├── Home.css
│   └── ViewItem.css
├── App.jsx                    # All routes (public / protected / admin-only)
├── index.css                  # Global styles + CSS variables
└── main.jsx
```
