# MedTech Frontend

Modern, production-ready healthcare frontend built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and real-time capabilities.

## 🚀 Features

- **Next.js 14**: App Router, Server Components, React 18
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling
- **Real-time**: Socket.io client for live updates
- **State Management**: Zustand for auth and global state
- **Forms**: React Hook Form + Yup validation
- **Maps**: Leaflet for driver/emergency tracking
- **Charts**: Recharts for admin dashboard
- **Animations**: Framer Motion
- **Responsive**: Mobile-first design

## 📋 Prerequisites

- Node.js 18+ or 20+
- Backend API running (see backend README)

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local with your configuration
nano .env.local

# Development mode
npm run dev

# Production build
npm run build
npm start
```

## 🔐 Environment Variables

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:5000
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
```

## 🗂️ Project Structure

```
frontend/
├── app/                      # Next.js App Router
│   ├── (dashboard)/         # Protected dashboard routes
│   │   ├── admin/           # Admin dashboard
│   │   ├── doctor/          # Doctor dashboard
│   │   ├── patient/         # Patient dashboard
│   │   ├── driver/          # Driver dashboard
│   │   └── layout.tsx       # Dashboard layout
│   ├── auth/                # Auth pages
│   │   ├── login/
│   │   └── signup/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page
├── components/              # React components
│   ├── ui/                  # Reusable UI components
│   ├── dashboard/           # Dashboard components
│   ├── chat/                # Chat components
│   └── emergency/           # Emergency components
├── lib/                     # Utilities and services
│   ├── api.ts               # API client
│   ├── socket.ts            # Socket.io client
│   └── stores/              # Zustand stores
│       └── authStore.ts
└── public/                  # Static assets
```

## 🎯 Key Pages

### Public Pages
- `/` - Landing page
- `/auth/login` - Login (all roles)
- `/auth/signup` - Signup (patients only)

### Protected Dashboards (Role-based)
- `/dashboard` - Auto-redirects to role-specific dashboard
- `/admin/dashboard` - Admin dashboard with stats
- `/doctor/dashboard` - Doctor appointments & patients
- `/patient/dashboard` - Book appointments, view records
- `/driver/dashboard` - Emergency assignments & map

## 🎨 Components Overview

### Dashboard Components
- `StatsCard` - Metric display cards
- `AppointmentsTable` - Appointments list
- `EmergenciesList` - Active emergencies
- `ChartComponent` - Recharts wrapper
- `DoctorAvailabilityToggle` - Online status

### Emergency Components
- `EmergencyButton` - Quick emergency report
- `EmergencyMap` - Leaflet map with markers
- `EmergencyCard` - Emergency details
- `DriverAssignment` - Assign driver UI

### Chat Components
- `ChatWindow` - Full chat interface
- `MessageList` - Paginated messages
- `MessageInput` - Send message with attachments
- `ConversationList` - List of conversations

### Appointment Components
- `DoctorSearch` - Search with filters
- `DoctorCard` - Doctor profile card
- `SlotPicker` - Available slots calendar
- `BookingForm` - Appointment booking

## 📱 User Flows

### Patient Flow
1. Signup/Login
2. View dashboard
3. Search doctors by specialization
4. View doctor availability
5. Book appointment
6. Chat with doctor
7. Report emergency (if needed)
8. View medical records

### Doctor Flow
1. Login
2. View today's appointments
3. Update online status
4. View patient details
5. Chat with patients
6. Complete appointments
7. Update medical records

### Driver Flow
1. Login
2. View map with active emergencies
3. Receive emergency assignment
4. Update status (en route, arrived)
5. Update location in real-time
6. Mark emergency resolved
7. Toggle availability

### Admin Flow
1. Login
2. View dashboard with stats
3. Monitor active emergencies
4. Assign drivers manually
5. Create staff users (doctors, nurses)
6. View audit logs
7. Manage system

## 🔌 Socket.io Integration

```typescript
import { socketClient } from '@/lib/socket';

// Connect (auto-connects on login)
socketClient.connect(token);

// Listen for events
socketClient.onChatMessage((message) => {
  console.log('New message:', message);
});

socketClient.onEmergencyReported((emergency) => {
  console.log('New emergency:', emergency);
});

// Emit events
socketClient.sendMessage(toUserId, content);
socketClient.updateDriverLocation(lat, lng);
```

## 🎨 Styling Guidelines

- Use Tailwind utility classes
- Custom colors in `tailwind.config.ts`
- Responsive: mobile-first approach
- Dark mode support (optional)
- Consistent spacing (4px increments)

## 🧪 Testing

```bash
# Run tests (if configured)
npm test

# Type checking
npx tsc --noEmit

# Linting
npm run lint
```

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production
vercel --prod
```

### Docker
```bash
# Build
docker build -t medtech-frontend .

# Run
docker run -p 3000:3000 medtech-frontend
```

### Environment Variables in Production
Make sure to set:
- `NEXT_PUBLIC_API_BASE_URL` to your production backend URL
- `NEXT_PUBLIC_WEBSOCKET_URL` to your production WebSocket URL
- `NEXT_PUBLIC_MAPBOX_TOKEN` if using Mapbox

## 🔒 Security Considerations

1. **Token Storage**: JWTs stored in localStorage (consider httpOnly cookies for production)
2. **API Calls**: All authenticated requests include Bearer token
3. **Role-based Access**: Middleware protects routes by role
4. **Input Validation**: Client-side validation with Yup
5. **XSS Protection**: React's built-in protection

## 📈 Performance Optimization

1. **Code Splitting**: Automatic with Next.js
2. **Image Optimization**: Use `next/image`
3. **Lazy Loading**: Dynamic imports for heavy components
4. **Caching**: API responses cached where appropriate
5. **Bundle Size**: Monitor with `@next/bundle-analyzer`

## 🐛 Debugging

```bash
# Enable verbose logging
DEBUG=* npm run dev

# Check bundle size
npm run build

# Inspect production build
npm run start
```

## 📚 Documentation

### API Client (`lib/api.ts`)
All API calls are centralized here with:
- Automatic token injection
- Error handling
- Response interceptors
- TypeScript types

### Auth Store (`lib/stores/authStore.ts`)
Zustand store for:
- Login/logout
- Token management
- User state
- Persistent storage

### Socket Client (`lib/socket.ts`)
Handles:
- Connection/reconnection
- Event listeners
- Emit helpers
- Error handling

## 🎯 TODOs for Production

- [ ] Implement proper error boundaries
- [ ] Add loading states everywhere
- [ ] Implement proper form validation
- [ ] Add comprehensive testing
- [ ] Implement proper error tracking (Sentry)
- [ ] Add analytics (Google Analytics, etc.)
- [ ] Implement PWA features
- [ ] Add push notifications
- [ ] Implement proper caching strategy
- [ ] Add internationalization (i18n)
- [ ] Optimize images and assets
- [ ] Add accessibility features (ARIA, keyboard navigation)
- [ ] Implement rate limiting on client
- [ ] Add proper logging
- [ ] Create comprehensive documentation

## 📄 License

MIT

## 👥 Support

For issues or questions, please open an issue on the repository.

---

**Note**: This is a comprehensive healthcare system. Ensure you comply with healthcare regulations (HIPAA, GDPR, etc.) in your jurisdiction before deploying to production.
