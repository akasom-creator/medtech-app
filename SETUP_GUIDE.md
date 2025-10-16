# 🚀 Complete Setup Guide - MedTech Full-Stack

This guide will help you set up and run the complete MedTech healthcare management system.

## Prerequisites Checklist

Before you begin, ensure you have:

- [ ] Node.js 18+ or 20+ installed (`node --version`)
- [ ] npm or yarn installed (`npm --version`)
- [ ] MongoDB 5+ installed and running (or Docker)
- [ ] Redis 6+ installed and running (or Docker)
- [ ] Git installed
- [ ] Code editor (VS Code recommended)
- [ ] (Optional) Docker and Docker Compose for containerized setup

## 🎯 Setup Options

Choose one of these setup methods:

### Option A: Docker Setup (Recommended for Quick Start)
### Option B: Manual Setup (Recommended for Development)
### Option C: Hybrid Setup (Manual backend, Docker for databases)

---

## Option A: Docker Setup (Easiest)

### Step 1: Clone and Navigate

```bash
git clone <repository-url>
cd medtech
```

### Step 2: Start All Services

```bash
# Start MongoDB, Redis, Backend, and Frontend
docker-compose up -d

# View logs
docker-compose logs -f
```

### Step 3: Seed the Database

```bash
docker-compose exec backend npm run seed
```

### Step 4: Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

### Step 5: Login with Demo Accounts

- Patient: `patient1@example.com` / `password123`
- Doctor: `sarah.johnson@medtech.com` / `password123`
- Admin: `admin@medtech.com` / `password123`
- Driver: `driver1@medtech.com` / `password123`

---

## Option B: Manual Setup (Best for Development)

### Backend Setup

#### 1. Install MongoDB

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Ubuntu:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Windows:**
Download from https://www.mongodb.com/try/download/community

**Verify MongoDB:**
```bash
mongosh
# Should connect successfully
```

#### 2. Install Redis

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

**Windows:**
Download from https://github.com/microsoftarchive/redis/releases

**Verify Redis:**
```bash
redis-cli ping
# Should return PONG
```

#### 3. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env

# Edit .env file
nano .env  # or use your preferred editor
```

**Required .env configuration:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/medtech
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-change-this-in-production
FRONTEND_URL=http://localhost:3000
```

**Optional (for full functionality):**
- AWS S3 credentials for file uploads
- SendGrid API key for emails
- Twilio credentials for SMS
- Mapbox token for maps

#### 4. Seed Database

```bash
npm run seed
```

You should see output with all created users and their credentials.

#### 5. Start Backend

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start
```

Backend should be running at http://localhost:5000

**Verify backend:**
```bash
curl http://localhost:5000/api/health
```

### Frontend Setup

#### 1. Setup Frontend

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment
cp .env.local.example .env.local

# Edit .env.local
nano .env.local
```

**Required .env.local configuration:**
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:5000
NEXT_PUBLIC_MAPBOX_TOKEN=optional-for-maps
```

#### 2. Start Frontend

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

Frontend should be running at http://localhost:3000

---

## Option C: Hybrid Setup

Use Docker for databases only:

```bash
# Start only MongoDB and Redis
docker-compose up mongodb redis -d

# Follow manual setup for backend and frontend
```

---

## 🧪 Verification Steps

### 1. Check All Services

```bash
# MongoDB
mongosh --eval "db.runCommand({ ping: 1 })"

# Redis
redis-cli ping

# Backend Health
curl http://localhost:5000/api/health

# Frontend
curl http://localhost:3000
```

### 2. Test Authentication

```bash
# Register a new patient
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient1@example.com",
    "password": "password123"
  }'
```

### 3. Test Real-time Connection

Open browser console at http://localhost:3000 and look for:
```
✅ Socket connected
```

---

## 📝 Common Issues & Solutions

### Issue: MongoDB Connection Failed

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not running, start it
# macOS/Linux:
brew services start mongodb-community@7.0
# or
sudo systemctl start mongod

# Check MongoDB logs
tail -f /usr/local/var/log/mongodb/mongo.log  # macOS
sudo tail -f /var/log/mongodb/mongod.log      # Linux
```

### Issue: Redis Connection Failed

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not running, start it
brew services start redis  # macOS
sudo systemctl start redis # Linux

# Check Redis logs
tail -f /usr/local/var/log/redis.log  # macOS
```

### Issue: Port Already in Use

**Solution:**
```bash
# Find process using port 5000 (backend)
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=5001
```

### Issue: Backend builds but crashes on start

**Solution:**
```bash
# Check logs
cd backend
npm run dev  # See detailed error

# Common fixes:
# 1. Check MongoDB is running
# 2. Check Redis is running
# 3. Verify .env file exists and has correct values
# 4. Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Frontend can't connect to backend

**Solution:**
```bash
# 1. Verify backend is running
curl http://localhost:5000/api/health

# 2. Check .env.local in frontend
cat frontend/.env.local

# 3. Check browser console for CORS errors
# If CORS error, check backend FRONTEND_URL in .env

# 4. Clear Next.js cache
cd frontend
rm -rf .next
npm run dev
```

### Issue: Socket.io not connecting

**Solution:**
```bash
# 1. Check WebSocket URL in frontend/.env.local
# Should be: ws://localhost:5000 (not http://)

# 2. Check browser console for errors

# 3. Test WebSocket connection manually:
# Use a tool like websocat:
websocat ws://localhost:5000
```

---

## 🎯 Next Steps After Setup

### 1. Explore the Application

**As Patient:**
1. Login at http://localhost:3000/auth/login
2. Use: `patient1@example.com` / `password123`
3. Explore: Search doctors, book appointments, view dashboard

**As Doctor:**
1. Login with: `sarah.johnson@medtech.com` / `password123`
2. Explore: View appointments, manage schedule, chat

**As Admin:**
1. Login with: `admin@medtech.com` / `password123`
2. Explore: Dashboard stats, manage users, view audit logs

**As Driver:**
1. Login with: `driver1@medtech.com` / `password123`
2. Explore: View emergencies on map, update status

### 2. Test Key Features

- [ ] Book an appointment as patient
- [ ] Confirm appointment as doctor
- [ ] Report an emergency as patient
- [ ] View emergency on driver dashboard
- [ ] Send a chat message
- [ ] View admin dashboard statistics
- [ ] Check audit logs as admin

### 3. Explore the Code

- Backend structure in `backend/src/`
- API routes in `backend/src/routes/`
- Frontend pages in `frontend/app/`
- Components in `frontend/components/`

### 4. Read Documentation

- Main README: `README.md`
- Backend docs: `backend/README.md`
- Frontend docs: `frontend/README.md`
- API samples: `backend/SAMPLE_API_CALLS.md`
- Postman collection: `backend/POSTMAN_COLLECTION.json`

---

## 🔧 Development Workflow

### Making Changes

**Backend:**
```bash
cd backend
# Code is in src/
# Changes auto-reload in dev mode (npm run dev)
```

**Frontend:**
```bash
cd frontend
# Code is in app/ and components/
# Changes auto-reload in dev mode (npm run dev)
```

### Adding New Features

1. **New API Endpoint:**
   - Add model in `backend/src/models/`
   - Add controller in `backend/src/controllers/`
   - Add route in `backend/src/routes/`
   - Register route in `backend/src/server.ts`

2. **New Frontend Page:**
   - Add page in `frontend/app/your-page/page.tsx`
   - Create components in `frontend/components/`
   - Add API calls in `frontend/lib/api.ts`

### Database Management

```bash
# View all users
mongosh medtech
db.users.find().pretty()

# Clear database
mongosh medtech
db.dropDatabase()

# Re-seed
cd backend && npm run seed
```

---

## 📊 Monitoring

### Backend Logs

```bash
# View logs
tail -f backend/logs/combined.log
tail -f backend/logs/error.log

# With Docker
docker-compose logs -f backend
```

### Database Monitoring

```bash
# MongoDB
mongosh medtech
db.stats()

# Redis
redis-cli
INFO
```

---

## 🚀 Production Deployment

Before deploying to production:

1. [ ] Change all default passwords and secrets
2. [ ] Set `NODE_ENV=production`
3. [ ] Use production MongoDB (replica set)
4. [ ] Use production Redis (cluster)
5. [ ] Configure real S3 bucket
6. [ ] Set up SendGrid/Twilio accounts
7. [ ] Configure SSL/TLS certificates
8. [ ] Set up monitoring (Sentry, etc.)
9. [ ] Configure backup strategy
10. [ ] Review security checklist in main README

---

## 📞 Getting Help

If you encounter issues:

1. Check logs (backend/logs/)
2. Check console (browser developer tools)
3. Review documentation
4. Check GitHub issues
5. Ensure all prerequisites are met
6. Try Docker setup as alternative

---

## ✅ Setup Checklist

- [ ] Node.js installed
- [ ] MongoDB installed and running
- [ ] Redis installed and running
- [ ] Backend dependencies installed
- [ ] Backend .env configured
- [ ] Database seeded
- [ ] Backend running on :5000
- [ ] Frontend dependencies installed
- [ ] Frontend .env.local configured
- [ ] Frontend running on :3000
- [ ] Can login with demo accounts
- [ ] Socket.io connected
- [ ] APIs responding

---

**Congratulations! 🎉**

You now have a complete, production-grade healthcare management system running locally!

Explore the features, read the documentation, and start building!
