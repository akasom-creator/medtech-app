# MedTech Backend API

Production-grade healthcare backend with Node.js, Express, MongoDB, Socket.io, and Redis.

## 🚀 Features

- **Authentication**: JWT-based auth with role-based access control (RBAC)
- **Real-time**: Socket.io for presence, chat, and live updates
- **Security**: Helmet, rate limiting, bcrypt, audit logging
- **Scalability**: Redis caching, Socket.io Redis adapter, pagination, indexes
- **File Storage**: S3-compatible signed URLs
- **Notifications**: Email (SendGrid), SMS (Twilio), Push (placeholder)
- **Audit Trail**: Complete PHI access logging
- **Geolocation**: Driver assignment with distance calculation
- **Appointment Booking**: Conflict prevention, slot generation
- **Emergency Dispatch**: Auto-assignment to nearest available drivers

## 📋 Prerequisites

- Node.js 18+ or 20+
- MongoDB 5+
- Redis 6+
- (Optional) Docker & Docker Compose

## 🛠️ Installation

### Option 1: Local Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start MongoDB and Redis (if not running)
# MongoDB: mongod
# Redis: redis-server

# Run database migrations/seed
npm run seed

# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

### Option 2: Docker Setup

```bash
# Start all services (MongoDB, Redis, Backend)
docker-compose up -d

# View logs
docker-compose logs -f backend

# Run seed script
docker-compose exec backend npm run seed

# Stop services
docker-compose down
```

## 🔐 Environment Variables

See `.env.example` for all required variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medtech
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
S3_BUCKET=medtech-uploads
S3_KEY=your-s3-key
S3_SECRET=your-s3-secret
SENDGRID_API_KEY=your-sendgrid-key
TWILIO_SID=your-twilio-sid
TWILIO_TOKEN=your-twilio-token
FRONTEND_URL=http://localhost:3000
```

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── config/           # Database & Redis configuration
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Auth, validation, audit, rate limiting
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API route definitions
│   ├── services/         # Business logic layer
│   ├── socket/           # Socket.io server
│   ├── types/            # TypeScript types
│   ├── utils/            # Helper functions
│   ├── scripts/          # Seed and utility scripts
│   └── server.ts         # Main application entry
├── tests/                # Jest tests
├── logs/                 # Log files
└── package.json
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new patient
- `POST /api/auth/login` - Login (all roles)
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users` - List users (admin only)
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `PATCH /api/users/status` - Update online status

### Doctors
- `GET /api/doctors` - Search doctors
- `GET /api/doctors/:id` - Get doctor profile
- `GET /api/doctors/:id/availability` - Get available slots
- `PATCH /api/doctors/:id` - Update doctor profile

### Appointments
- `POST /api/appointments/book` - Book appointment
- `GET /api/appointments` - List appointments
- `GET /api/appointments/slots` - Get available slots
- `PATCH /api/appointments/:id/status` - Update status

### Emergencies
- `POST /api/emergencies/report` - Report emergency
- `GET /api/emergencies` - List emergencies
- `GET /api/emergencies/:id` - Get emergency details
- `PATCH /api/emergencies/:id/assign` - Assign driver (admin)
- `PATCH /api/emergencies/:id/status` - Update status

### Drivers
- `POST /api/drivers` - Create driver (admin only)
- `GET /api/drivers/available` - Get available drivers
- `GET /api/drivers/:id` - Get driver details
- `PATCH /api/drivers/:id/location` - Update location
- `PATCH /api/drivers/:id/availability` - Update availability

### Chat
- `POST /api/chat/send` - Send message
- `GET /api/chat/conversation` - Get conversation
- `PATCH /api/chat/read` - Mark messages as read
- `GET /api/chat/unread` - Get unread count

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/audit-logs` - Audit logs
- `POST /api/admin/staff` - Create staff user

### Files
- `POST /api/files/signed-url` - Get S3 upload URL
- `GET /api/files/download-url` - Get S3 download URL

### Health
- `GET /api/health` - Health check

## 🔌 WebSocket Events

### Client → Server
- `presence:status` - Update presence status
- `chat:message` - Send chat message
- `chat:typing` - Typing indicator
- `emergency:reported` - Emergency reported
- `emergency:update` - Emergency status update
- `driver:location` - Driver location update
- `appointment:updated` - Appointment updated

### Server → Client
- `presence:update` - User presence changed
- `chat:message` - New message received
- `chat:typing` - User typing
- `emergency:reported` - New emergency alert
- `emergency:update` - Emergency status changed
- `driver:location` - Driver location updated
- `appointment:updated` - Appointment changed

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/auth.test.ts
```

## 📦 Seed Data

After running `npm run seed`, you'll have:

- 1 Admin user
- 3 Doctors (with schedules)
- 5 Nurses
- 10 Patients
- 3 Drivers (available)
- 10 Appointments
- 2 Active emergencies

**All passwords**: `password123`

**Sample logins**:
- Admin: `admin@medtech.com`
- Doctor: `sarah.johnson@medtech.com`
- Patient: `patient1@example.com`
- Driver: `driver1@medtech.com`

## 🔧 Sample API Calls

### Register Patient
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient1@example.com",
    "password": "password123"
  }'
```

### Search Doctors
```bash
curl "http://localhost:5000/api/doctors?specialization=Cardiology&onlineNow=true"
```

### Book Appointment
```bash
curl -X POST http://localhost:5000/api/appointments/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "doctorId": "DOCTOR_ID",
    "startAt": "2024-12-20T10:00:00Z",
    "endAt": "2024-12-20T10:30:00Z"
  }'
```

### Report Emergency
```bash
curl -X POST http://localhost:5000/api/emergencies/report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "patientId": "PATIENT_ID",
    "location": {
      "lat": 40.7128,
      "lng": -74.0060,
      "address": "123 Emergency St"
    },
    "severity": "high",
    "notes": "Chest pain"
  }'
```

### Admin: Create Driver
```bash
curl -X POST http://localhost:5000/api/drivers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "name": "Driver Name",
    "email": "driver@medtech.com",
    "password": "password123",
    "phone": "+1234567890",
    "licenseNumber": "DL12345",
    "vehiclePlate": "AMB-123",
    "vehicleType": "ambulance",
    "currentLocation": {
      "lat": 40.7128,
      "lng": -74.0060
    }
  }'
```

### Driver: Mark Arrived
```bash
curl -X PATCH http://localhost:5000/api/emergencies/EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DRIVER_TOKEN" \
  -d '{
    "status": "arrived"
  }'
```

## 📊 Admin Dashboard Stats
```bash
curl http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

Returns:
- Total counts (patients, doctors, nurses, drivers, appointments)
- Active emergencies count
- Available drivers count
- Appointments by day (last 30 days)
- Emergencies by status
- Recent emergencies

## 🔐 Security Features

1. **Authentication**: JWT tokens with expiry
2. **Authorization**: Role-based access control
3. **Rate Limiting**: Prevents abuse
4. **Input Validation**: Express-validator
5. **Password Hashing**: bcrypt with salt
6. **Helmet**: Security headers
7. **Audit Logging**: All PHI access tracked
8. **CORS**: Configurable origin
9. **Sanitization**: Sensitive data removal in logs

## 📈 Performance & Scalability

1. **Database Indexes**: Optimized queries on frequently accessed fields
2. **Redis Caching**: Presence management, session caching
3. **Pagination**: All list endpoints support pagination
4. **Socket.io Redis Adapter**: Horizontal scaling
5. **Compression**: Response compression middleware
6. **Connection Pooling**: MongoDB connection pool
7. **Geospatial Queries**: Efficient driver location searches

## 🐛 Debugging

```bash
# View logs
tail -f logs/combined.log
tail -f logs/error.log

# PM2 logs (if using PM2)
pm2 logs medtech-backend

# Docker logs
docker-compose logs -f backend
```

## 🚢 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Configure MongoDB replica set
- [ ] Set up Redis cluster
- [ ] Configure S3 bucket with proper IAM
- [ ] Set up SendGrid/Twilio accounts
- [ ] Configure CORS with production frontend URL
- [ ] Set up SSL/TLS certificates
- [ ] Configure monitoring (Sentry)
- [ ] Set up log aggregation
- [ ] Configure backup strategy
- [ ] Set up rate limiting appropriately

### Deployment Options

1. **VPS/Dedicated Server**: Use PM2 for process management
2. **Docker**: Use docker-compose or Kubernetes
3. **Cloud**: AWS, GCP, Azure with managed MongoDB/Redis
4. **PaaS**: Heroku, Render, Railway (simpler but less control)

## 📄 License

MIT

## 👥 Support

For issues or questions, please open an issue on the repository.
