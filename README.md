
# His & Her's Salon Booking System

A complete MERN stack (MongoDB, Express, React, Node.js) booking application.

## Quick Start Guide

### 1. Installation
You must install dependencies for **BOTH** the frontend (root) and backend folders.

**Step A: Install Frontend Dependencies**
```bash
# In the root directory
npm install
```

**Step B: Install Backend Dependencies**
```bash
# Go to backend folder
cd backend
npm install
# Go back to root
cd ..
```

### 2. Configuration
Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/salon_db
```

### 3. Run the App
Run both servers with one command:
```bash
npm run dev
```

- Frontend will run at: `http://localhost:3000`
- Backend will run at: `http://localhost:5000`

### 4. Switch to Live Database
By default, the app uses **Mock Data** (LocalStorage) so you can test it immediately without MongoDB running. 

To switch to the real MongoDB backend:
1. Open `services/api.ts`.
2. Change `const USE_MOCK = true;` to `const USE_MOCK = false;`.
