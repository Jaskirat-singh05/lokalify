# 🔧 Lokalify — Local Services Marketplace

A full-stack web application for discovering and booking local service providers like electricians, plumbers, maids, mechanics, salon workers, drivers, and more.

---

## 📁 Project Folder Structure

```
lokalify/
├── package.json                    # Root scripts (run both frontend + backend)
├── README.md
│
├── backend/                        # Node.js + Express API
│   ├── server.js                   # Entry point
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   │   ├── database.js             # PostgreSQL connection
│   │   └── migrate.js              # DB migration script
│   ├── middleware/
│   │   └── auth.js                 # JWT auth middleware
│   ├── controllers/
│   │   ├── authController.js       # OTP login/register
│   │   ├── providerController.js   # Provider CRUD
│   │   └── resourceController.js  # Bookings, reviews, services, admin
│   ├── routes/
│   │   └── index.js                # All API routes
│   └── uploads/                    # Uploaded documents (auto-created)
│
└── frontend/                       # React + Tailwind CSS
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css               # Global styles
        ├── App.jsx                 # Router + layout
        ├── context/
        │   └── AuthContext.jsx     # Auth state
        ├── utils/
        │   ├── api.js              # Axios + all API calls
        │   └── helpers.js          # Utility functions
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.jsx
        │   │   └── Footer.jsx
        │   ├── provider/
        │   │   └── ProviderCard.jsx
        │   └── common/
        │       ├── Loading.jsx
        │       ├── StarRating.jsx
        │       └── ProtectedRoute.jsx
        └── pages/
            ├── public/
            │   ├── HomePage.jsx
            │   ├── ServicesPage.jsx
            │   ├── ProviderProfilePage.jsx
            │   └── LoginPage.jsx
            ├── user/
            │   └── UserDashboard.jsx
            ├── provider/
            │   ├── ProviderRegisterPage.jsx
            │   └── ProviderDashboard.jsx
            └── admin/
                └── AdminDashboard.jsx
```

---

## ⚙️ Prerequisites

Before you begin, ensure you have:

- **Node.js** v18+ → https://nodejs.org
- **PostgreSQL** v14+ → https://postgresql.org (or use a cloud DB)
- **npm** v9+
- A **Twilio** account (optional, for real OTP) → https://twilio.com
- A **Google Maps** API key (optional, for maps) → https://console.cloud.google.com

---

## 🚀 Quick Start (Local Development)

### Step 1: Clone and Install

```bash
git clone https://github.com/yourusername/lokalify.git
cd lokalify

# Install all dependencies
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 2: Configure Environment Variables

**Backend:**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# PostgreSQL connection string
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/lokalify

# JWT Secret (change this!)
JWT_SECRET=your_super_secret_key_here_make_it_long_and_random
JWT_EXPIRES_IN=7d

# Twilio (leave blank for dev mode — OTP will be printed to console)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Admin phone number (this phone will get admin role automatically)
ADMIN_PHONE=+919876543210
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### Step 3: Set Up PostgreSQL Database

**Create the database:**
```bash
psql -U postgres
CREATE DATABASE lokalify;
\q
```

Or using createdb:
```bash
createdb -U postgres lokalify
```

**Run migrations:**
```bash
cd backend
npm run migrate
```

This will:
- Create all tables (users, providers, categories, services, reviews, bookings, favorites, otps)
- Insert 12 default service categories
- Create all necessary indexes

---

### Step 4: Start the Development Servers

**Option A: Run both together (from root)**
```bash
npm run dev
```

**Option B: Run separately**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm start
```

**URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/health

---

## 🔐 Authentication Flow

Lokalify uses **phone OTP authentication** (no passwords):

1. Enter phone number → OTP sent (in dev mode, OTP is auto-filled from console/response)
2. Verify OTP → JWT token issued
3. Token stored in `localStorage` → used for all authenticated API calls

**Admin setup:**
Set `ADMIN_PHONE` in `.env` to your phone number. When you log in with that number, your account gets admin role automatically.

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/send-otp` | Send OTP to phone |
| POST | `/api/auth/verify-otp` | Verify OTP, get JWT |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Providers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/providers` | List providers (with filters) |
| GET | `/api/providers/:id` | Get provider detail |
| POST | `/api/providers/register` | Register as provider |
| PUT | `/api/providers/me` | Update own provider profile |
| GET | `/api/providers/me` | Get own dashboard data |
| POST | `/api/providers/upload-document` | Upload ID document |
| POST | `/api/providers/:id/favorite` | Toggle favorite |

### Query Params for GET /api/providers:
```
category=Electrician
search=plumber
min_rating=4
max_price=500
availability=available
sort=rating|price|experience|bookings
page=1
limit=12
```

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | Get my bookings |
| PATCH | `/api/bookings/:id/status` | Update booking status |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews` | Submit review |
| GET | `/api/providers/:id/reviews` | Get provider reviews |

### Admin (requires admin role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/users` | List all users |
| PATCH | `/api/admin/users/:id/toggle` | Enable/disable user |
| PATCH | `/api/admin/providers/:id/verify` | Verify provider |

---

## 🏗️ Database Schema

```sql
users          → id, name, phone, email, role, avatar_url, location, is_active
otps           → id, phone, otp, expires_at, is_used
categories     → id, name, icon, description, is_active
providers      → id, user_id, category_id, bio, experience, service_area, pricing, verification_level, avg_rating
services       → id, provider_id, service_name, description, price, price_unit, duration_minutes
reviews        → id, provider_id, user_id, booking_id, rating, comment
bookings       → id, user_id, provider_id, service_id, booking_date, address, status, notes
favorites      → id, user_id, provider_id
```

---

## 🏷️ Verification Level System

| Level | Badge | Requirement |
|-------|-------|-------------|
| 1 | ✓ Registered | Default on signup |
| 2 | 🛡 ID Verified | ID document uploaded + admin approved |
| 3 | ⭐ Top Rated | Auto-assigned when avg rating ≥ 4.5 with 10+ reviews |

---

## 🚀 Deployment Guide

### Option A: Deploy on Railway (Easiest)

1. Push code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add a PostgreSQL plugin in Railway
4. Set environment variables from `.env.example`
5. Deploy!

### Option B: Deploy on Render

**Backend:**
1. Create new Web Service at https://render.com
2. Connect your repo, set Root Directory: `backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add PostgreSQL database from Render dashboard
6. Set all environment variables

**Frontend:**
1. Create new Static Site at Render
2. Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `build`
5. Set `REACT_APP_API_URL=https://your-backend.onrender.com/api`

### Option C: Deploy on VPS (Ubuntu)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Install PM2 (process manager)
sudo npm install -g pm2

# Setup project
git clone your-repo
cd lokalify
npm run install:all

# Configure .env files
# Run migrations
npm run migrate

# Start backend with PM2
cd backend
pm2 start server.js --name lokalify-api

# Build frontend
cd ../frontend
npm run build

# Serve with Nginx (install nginx and point to /frontend/build)
```

**Nginx config snippet:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    root /var/www/lokalify/frontend/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🧪 Testing the App

1. **Sign up** → Go to http://localhost:3000/login → Enter any phone → Use OTP from terminal
2. **Browse services** → http://localhost:3000/services
3. **Register as provider** → http://localhost:3000/provider/register
4. **Admin panel** → Login with ADMIN_PHONE → http://localhost:3000/admin

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Tailwind CSS |
| State | React Context API, useState/useEffect |
| API calls | Axios with interceptors |
| Backend | Node.js, Express.js |
| Database | PostgreSQL with `pg` driver |
| Auth | JWT + Phone OTP (Twilio in prod) |
| File uploads | Multer |
| Security | Helmet, CORS, Rate limiting |
| Dev | Nodemon, Concurrently |

---

## 🛠️ Common Issues

**"OTP not received"** → In dev mode, check your terminal output for the OTP code

**"Database connection failed"** → Verify `DATABASE_URL` in `.env` and ensure PostgreSQL is running

**"Migration failed"** → Make sure the `lokalify` database exists first: `createdb lokalify`

**"CORS error"** → Check that `REACT_APP_API_URL` in frontend `.env` points to the correct backend URL

**Port conflicts** → Change `PORT` in backend `.env` or kill existing processes: `lsof -ti:5000 | xargs kill`

---

## 📄 License

MIT License — free to use for personal and commercial projects.
