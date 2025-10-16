# 🏥 MedTech - Full-Stack Healthcare Management System

Complete, production-minded full-stack healthcare application with TypeScript, real-time communication, emergency dispatch, and role-based access control.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Real-time Features](#real-time-features)
- [Security & Compliance](#security--compliance)
- [Deployment](#deployment)
- [Testing](#testing)
- [License](#license)

## 🎯 Overview

MedTech is a comprehensive healthcare management system that includes:

- **Patient Portal**: Book appointments, view medical records, emergency help
- **Doctor Portal**: Manage appointments, patient records, availability
- **Admin Dashboard**: System monitoring, staff management, analytics
- **Driver Dashboard**: Emergency response, real-time tracking, assignments
- **Real-time Communication**: Chat, presence, live updates via Socket.io
- **Emergency Dispatch**: Automatic driver assignment with geolocation
- **Audit Logging**: Complete PHI access tracking for compliance

## ✨ Features

### For Patients
- ✅ Self-registration and authentication
- ✅ Search and book appointments with doctors
- ✅ View available time slots
- ✅ Access medical records and history
- ✅ Report emergencies with automatic dispatch
- ✅ Real-time chat with healthcare providers
- ✅ AI symptom checker (placeholder)

### For Doctors
- ✅ Manage appointments and schedules
- ✅ View patient medical records
- ✅ Update availability status
- ✅ Real-time communication with patients
- ✅ Complete and document consultations

### For Nurses
- ✅ View patient records
- ✅ Assist in patient care
- ✅ Communication with team

### For Drivers
- ✅ View assigned emergencies on map
- ✅ Real-time location tracking
- ✅ Update emergency status (en route, arrived, resolved)
- ✅ Toggle availability
- ✅ Communication with admin and clinicians

### For Admins
- ✅ Dashboard with comprehensive statistics
- ✅ Monitor active emergencies
- ✅ Assign drivers to emergencies
- ✅ Create and manage staff users
- ✅ View audit logs for compliance
- ✅ System health monitoring

## 🏗️ Architecture

```
┌─────────────┐
│  Frontend   │  Next.js 14 (App Router) + TypeScript
│  (React)    │  Tailwind CSS + Zustand + Socket.io Client
└──────┬──────┘
       │ HTTP/WS
       ▼
┌─────────────┐
│   Backend   │  Node.js + Express + TypeScript
│   (API)     │  Socket.io + JWT Auth + RBAC
└──────┬──────┘
       │
       ├──────────┐
       ▼          ▼
┌──────────┐  ┌──────────┐
│ MongoDB  │  │  Redis   │
│ (Database)│  │ (Cache)  │
└──────────┘  └──────────┘
```

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB 5+ with Mongoose ODM
- **Cache**: Redis 6+
- **Real-time**: Socket.io with Redis adapter
- **Authentication**: JWT with bcrypt
- **Validation**: Express-validator + Joi
- **File Storage**: AWS S3 (or compatible)
- **Notifications**: SendGrid (email), Twilio (SMS)
- **Logging**: Winston
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Forms**: React Hook Form + Yup
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Maps**: Leaflet / Mapbox
- **Charts**: Recharts
- **Animations**: Framer Motion

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or 20+
- MongoDB 5+
- Redis 6+
- (Optional) Docker & Docker Compose

### Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd medtech

# Start all services
docker-compose up -d

# Seed the database
docker-compose exec backend npm run seed

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# API Health: http://localhost:5000/api/health
```

### Manual Setup

#### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start MongoDB and Redis
# Make sure they're running on default ports

# Seed the database
npm run seed

# Start development server
npm run dev

# Backend will be available at http://localhost:5000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local
nano .env.local

# Start development server
npm run dev

# Frontend will be available at http://localhost:3000
```

## 📁 Project Structure

```
medtech/
├── backend/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # Database, Redis configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth, validation, audit
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # Express routes
│   │   ├── services/       # Business logic
│   │   ├── socket/         # Socket.io server
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Helper functions
│   │   └── server.ts       # Main entry point
│   ├── tests/              # Jest tests
│   ├── .env.example        # Environment template
│   ├── Dockerfile          # Docker configuration
│   ├── docker-compose.yml  # Docker Compose
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md           # Backend documentation
│
├── frontend/               # Next.js frontend
│   ├── app/               # Next.js App Router
│   │   ├── (dashboard)/   # Protected routes
│   │   ├── auth/          # Authentication pages
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/        # React components
│   ├── lib/               # Utilities
│   │   ├── api.ts        # API client
│   │   ├── socket.ts     # Socket.io client
│   │   └── stores/       # Zustand stores
│   ├── public/           # Static assets
│   ├── .env.local.example
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md         # Frontend documentation
│
├── README.md             # This file
└── docker-compose.yml    # Full-stack Docker setup
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected endpoints require a Bearer token:
```
Authorization: Bearer <your-jwt-token>
```

### Key Endpoints

#### Auth
- `POST /auth/register` - Register patient
- `POST /auth/login` - Login (all roles)
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout

#### Doctors
- `GET /doctors` - Search doctors
- `GET /doctors/:id` - Get doctor profile
- `GET /doctors/:id/availability` - Get available slots

#### Appointments
- `POST /appointments/book` - Book appointment
- `GET /appointments` - List appointments
- `PATCH /appointments/:id/status` - Update status

#### Emergencies
- `POST /emergencies/report` - Report emergency
- `GET /emergencies` - List emergencies
- `PATCH /emergencies/:id/assign` - Assign driver (admin)
- `PATCH /emergencies/:id/status` - Update status

#### Drivers
- `POST /drivers` - Create driver (admin)
- `GET /drivers/available` - Get available drivers
- `PATCH /drivers/:id/location` - Update location
- `PATCH /drivers/:id/availability` - Toggle availability

#### Chat
- `POST /chat/send` - Send message
- `GET /chat/conversation` - Get conversation
- `GET /chat/unread` - Get unread count

#### Admin
- `GET /admin/stats` - Dashboard statistics
- `GET /admin/audit-logs` - Audit logs
- `POST /admin/staff` - Create staff user

**Full API documentation**: See `backend/SAMPLE_API_CALLS.md` and `backend/POSTMAN_COLLECTION.json`

## 👥 User Roles

### Patient
- Self-registration allowed
- Book appointments
- View own medical records
- Report emergencies
- Chat with healthcare providers

### Doctor
- Created by admin
- Manage appointments
- Update availability
- View patient records (with audit logging)
- Chat with patients

### Nurse
- Created by admin
- Assist with patient care
- Limited record access
- Team communication

### Driver
- Created by admin
- View assigned emergencies
- Update location and status
- Real-time tracking

### Admin
- Created by super admin
- Full system access
- Create staff users
- Monitor all activities
- View audit logs

## 🔌 Real-time Features

### Socket.io Events

#### Client → Server
- `presence:status` - Update online status
- `chat:message` - Send message
- `chat:typing` - Typing indicator
- `emergency:reported` - Report emergency
- `driver:location` - Update driver location

#### Server → Client
- `presence:update` - User presence changed
- `chat:message` - New message
- `emergency:reported` - New emergency alert
- `emergency:update` - Emergency status changed
- `driver:location` - Driver location updated
- `appointment:updated` - Appointment changed

## 🔒 Security & Compliance

### Security Features
1. **Authentication**: JWT with expiry
2. **Authorization**: Role-based access control (RBAC)
3. **Password Security**: bcrypt with salt rounds
4. **Rate Limiting**: Prevents abuse
5. **Input Validation**: All inputs validated
6. **Audit Logging**: All PHI access logged
7. **CORS**: Configurable origins
8. **Helmet**: Security headers
9. **SQL Injection**: Mongoose ODM protection
10. **XSS**: React built-in protection

### Compliance Considerations
- **HIPAA**: Audit logs, encryption at rest/transit
- **GDPR**: Right to access, right to be forgotten
- **Consent**: Database flags for recording consent
- **Data Retention**: Configurable retention policies
- **Encryption**: TLS assumed, consider field-level encryption

**⚠️ Note**: This is a demo. For production healthcare use, engage legal and compliance experts.

## 🚢 Deployment

### Docker Deployment

```bash
# Production build
docker-compose -f docker-compose.prod.yml up -d

# Scale backend
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

### Cloud Deployment

#### Backend Options
- **AWS**: EC2, ECS, Elastic Beanstalk
- **GCP**: Compute Engine, Cloud Run
- **Azure**: App Service, Container Instances
- **Heroku/Render**: Simpler but less control

#### Frontend Options
- **Vercel**: Recommended for Next.js
- **Netlify**: Alternative
- **AWS Amplify**: Full AWS integration
- **CloudFlare Pages**: Edge deployment

#### Database Options
- **MongoDB Atlas**: Managed MongoDB
- **AWS DocumentDB**: MongoDB-compatible
- **Self-hosted**: MongoDB replica set

#### Redis Options
- **Redis Cloud**: Managed Redis
- **AWS ElastiCache**: Managed Redis
- **Self-hosted**: Redis cluster

### Environment Variables

**Backend Production**:
- Set strong `JWT_SECRET`
- Configure `MONGODB_URI` to replica set
- Configure `REDIS_URL` to cluster
- Set up `S3_*` credentials
- Configure `SENDGRID_API_KEY`, `TWILIO_*`
- Set `NODE_ENV=production`
- Configure `FRONTEND_URL` for CORS

**Frontend Production**:
- Set `NEXT_PUBLIC_API_BASE_URL` to production backend
- Set `NEXT_PUBLIC_WEBSOCKET_URL` to production WebSocket
- Configure `NEXT_PUBLIC_MAPBOX_TOKEN`

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test
npm test -- tests/auth.test.ts
```

### Integration Testing

Sample flows provided in:
- `backend/SAMPLE_API_CALLS.md`
- `backend/POSTMAN_COLLECTION.json`

### Load Testing

Use tools like:
- **Artillery**: `artillery quick --count 100 -n 20 http://localhost:5000/api/health`
- **k6**: Load testing
- **Apache JMeter**: Full suite

## 🎯 Seed Data

After running `npm run seed` in backend:

**Login Credentials** (password: `password123`):
- Admin: `admin@medtech.com`
- Doctor: `sarah.johnson@medtech.com`
- Patient: `patient1@example.com`
- Driver: `driver1@medtech.com`

**Seeded Data**:
- 1 Hospital
- 1 Admin user
- 3 Doctors (with schedules)
- 5 Nurses
- 10 Patients (with medical records)
- 3 Drivers (available, with locations)
- 10 Appointments (mixed statuses)
- 2 Active emergencies

## 📈 Performance & Scalability

### Database Optimization
- Indexes on frequently queried fields
- Compound indexes for complex queries
- Geospatial indexes for location queries
- Pagination on all list endpoints

### Caching Strategy
- Redis for presence data
- API response caching
- Socket.io Redis adapter for horizontal scaling

### Horizontal Scaling
- Stateless backend servers
- Socket.io Redis adapter for multi-instance
- Load balancer (NGINX, AWS ALB)
- MongoDB replica set for reads
- Redis cluster for cache

## 🐛 Troubleshooting

### Backend Issues

```bash
# Check logs
tail -f backend/logs/combined.log

# Check MongoDB connection
mongo mongodb://localhost:27017/medtech

# Check Redis connection
redis-cli ping

# Health check
curl http://localhost:5000/api/health
```

### Frontend Issues

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check API connection
curl http://localhost:5000/api/health
```

## 📝 Development Notes

### Code Quality
- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for both projects
- **Prettier**: Code formatting (optional)
- **Git Hooks**: Consider husky for pre-commit checks

### Best Practices
1. Never commit `.env` files
2. Use environment variables for all secrets
3. Validate all inputs on both client and server
4. Log errors but sanitize sensitive data
5. Use TypeScript strictly
6. Write tests for critical flows
7. Document complex logic
8. Use meaningful commit messages

## 🤝 Contributing

This is a reference implementation. Feel free to:
- Report issues
- Suggest features
- Submit pull requests
- Use as learning material

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by real-world healthcare systems
- Designed for scalability and security

## 📞 Support

For questions or issues:
- Open an issue on GitHub
- Check documentation in respective README files
- Review sample API calls and Postman collection

---

## ⚠️ Important Disclaimers

1. **Not Medical Advice**: This system is for demonstration purposes
2. **Compliance**: Consult legal experts before production use
3. **Security**: Conduct thorough security audits before deployment
4. **Testing**: Extensive testing required for healthcare use
5. **Data Protection**: Implement proper encryption and access controls
6. **Liability**: Use at your own risk

---

**Built with ❤️ by [devlo](https://devlo.ai)**

For a production deployment of this system, please ensure:
- HIPAA compliance audit
- Security penetration testing
- Legal review of consent and privacy policies
- Backup and disaster recovery plan
- 24/7 monitoring and support
- Regular security updates
