# Sample API Calls

Complete collection of sample API calls for testing the MedTech backend.

## Setup

```bash
# Base URL
BASE_URL="http://localhost:5000"

# After login, save your token
TOKEN="your-jwt-token-here"
```

## 1. Authentication

### Register a Patient
```bash
curl -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Smith",
    "email": "alice@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'
```

### Login
```bash
curl -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient1@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl $BASE_URL/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### Logout
```bash
curl -X POST $BASE_URL/api/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

## 2. Doctors

### Search Doctors
```bash
# All doctors
curl "$BASE_URL/api/doctors"

# By specialization
curl "$BASE_URL/api/doctors?specialization=Cardiology"

# Online doctors only
curl "$BASE_URL/api/doctors?onlineNow=true"

# By hospital and minimum rating
curl "$BASE_URL/api/doctors?hospitalId=HOSPITAL_ID&minRating=4.5"

# With pagination
curl "$BASE_URL/api/doctors?page=1&limit=10"
```

### Get Doctor Profile
```bash
curl "$BASE_URL/api/doctors/DOCTOR_ID"
```

### Get Doctor Availability
```bash
curl "$BASE_URL/api/doctors/DOCTOR_ID/availability?date=2024-12-20"
```

### Update Doctor Profile (doctor or admin)
```bash
curl -X PATCH $BASE_URL/api/doctors/DOCTOR_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "specializations": ["Cardiology", "Internal Medicine"],
    "qualifications": "MD, FACC",
    "yearsExperience": 15,
    "consultationDurationMinutes": 30,
    "schedule": [
      { "dayOfWeek": 1, "from": "09:00", "to": "17:00" },
      { "dayOfWeek": 2, "from": "09:00", "to": "17:00" },
      { "dayOfWeek": 3, "from": "09:00", "to": "17:00" },
      { "dayOfWeek": 4, "from": "09:00", "to": "17:00" },
      { "dayOfWeek": 5, "from": "09:00", "to": "17:00" }
    ]
  }'
```

## 3. Appointments

### Get Available Slots
```bash
curl "$BASE_URL/api/appointments/slots?doctorId=DOCTOR_ID&date=2024-12-20"
```

### Book Appointment
```bash
curl -X POST $BASE_URL/api/appointments/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "doctorId": "DOCTOR_ID",
    "startAt": "2024-12-20T10:00:00Z",
    "endAt": "2024-12-20T10:30:00Z",
    "notes": "Regular checkup"
  }'
```

### List My Appointments (Patient)
```bash
curl "$BASE_URL/api/appointments" \
  -H "Authorization: Bearer $PATIENT_TOKEN"
```

### List My Appointments (Doctor)
```bash
curl "$BASE_URL/api/appointments" \
  -H "Authorization: Bearer $DOCTOR_TOKEN"
```

### Filter Appointments by Status
```bash
curl "$BASE_URL/api/appointments?status=confirmed" \
  -H "Authorization: Bearer $TOKEN"
```

### Update Appointment Status (Doctor/Admin)
```bash
# Confirm
curl -X PATCH $BASE_URL/api/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -d '{ "status": "confirmed" }'

# Complete
curl -X PATCH $BASE_URL/api/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -d '{ "status": "completed", "notes": "Consultation completed successfully" }'

# Cancel
curl -X PATCH $BASE_URL/api/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "status": "cancelled" }'
```

## 4. Emergencies

### Report Emergency
```bash
curl -X POST $BASE_URL/api/emergencies/report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PATIENT_TOKEN" \
  -d '{
    "location": {
      "lat": 40.7128,
      "lng": -74.0060,
      "address": "123 Emergency Ave, New York, NY"
    },
    "severity": "high",
    "notes": "Severe chest pain and difficulty breathing"
  }'
```

### List Emergencies (Admin/Driver)
```bash
# All emergencies (admin)
curl "$BASE_URL/api/emergencies" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by status
curl "$BASE_URL/api/emergencies?status=reported" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by severity
curl "$BASE_URL/api/emergencies?severity=high" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# My assigned emergencies (driver)
curl "$BASE_URL/api/emergencies" \
  -H "Authorization: Bearer $DRIVER_TOKEN"
```

### Get Emergency Details
```bash
curl "$BASE_URL/api/emergencies/EMERGENCY_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### Assign Driver (Admin Only)
```bash
curl -X PATCH $BASE_URL/api/emergencies/EMERGENCY_ID/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "driverId": "DRIVER_USER_ID"
  }'
```

### Update Emergency Status (Driver)
```bash
# En route
curl -X PATCH $BASE_URL/api/emergencies/EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{ "status": "en_route" }'

# Arrived
curl -X PATCH $BASE_URL/api/emergencies/EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{ "status": "arrived" }'

# Resolved
curl -X PATCH $BASE_URL/api/emergencies/EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{ "status": "resolved" }'
```

## 5. Drivers

### Create Driver (Admin Only)
```bash
curl -X POST $BASE_URL/api/drivers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "John Driver",
    "email": "john.driver@medtech.com",
    "password": "password123",
    "phone": "+1234567890",
    "licenseNumber": "DL987654",
    "vehiclePlate": "AMB-999",
    "vehicleType": "ambulance",
    "currentLocation": {
      "lat": 40.7128,
      "lng": -74.0060
    }
  }'
```

### Get Available Drivers
```bash
# All available drivers
curl "$BASE_URL/api/drivers/available" \
  -H "Authorization: Bearer $TOKEN"

# Drivers near a location (within radius)
curl "$BASE_URL/api/drivers/available?near=40.7128,-74.0060&radius=10" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Driver Details
```bash
curl "$BASE_URL/api/drivers/DRIVER_USER_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### Update Driver Location
```bash
curl -X PATCH $BASE_URL/api/drivers/DRIVER_USER_ID/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{
    "lat": 40.7580,
    "lng": -73.9855
  }'
```

### Update Driver Availability
```bash
# Set available
curl -X PATCH $BASE_URL/api/drivers/DRIVER_USER_ID/availability \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{ "available": true }'

# Set unavailable
curl -X PATCH $BASE_URL/api/drivers/DRIVER_USER_ID/availability \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{ "available": false }'
```

## 6. Chat

### Send Message
```bash
curl -X POST $BASE_URL/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "toUserId": "RECIPIENT_USER_ID",
    "content": "Hello, I have a question about my appointment."
  }'
```

### Get Conversation
```bash
curl "$BASE_URL/api/chat/conversation?userA=USER_A_ID&userB=USER_B_ID&limit=50" \
  -H "Authorization: Bearer $TOKEN"

# With cursor for pagination
curl "$BASE_URL/api/chat/conversation?userA=USER_A_ID&userB=USER_B_ID&limit=50&cursor=2024-12-01T10:00:00Z" \
  -H "Authorization: Bearer $TOKEN"
```

### Mark Messages as Read
```bash
curl -X PATCH $BASE_URL/api/chat/read \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "messageIds": ["MSG_ID_1", "MSG_ID_2", "MSG_ID_3"]
  }'
```

### Get Unread Count
```bash
curl "$BASE_URL/api/chat/unread" \
  -H "Authorization: Bearer $TOKEN"
```

## 7. Admin

### Get Dashboard Stats
```bash
curl "$BASE_URL/api/admin/stats" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Get Audit Logs
```bash
# All logs
curl "$BASE_URL/api/admin/audit-logs" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by actor
curl "$BASE_URL/api/admin/audit-logs?actorId=USER_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by resource type
curl "$BASE_URL/api/admin/audit-logs?resourceType=PatientRecord" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by specific resource
curl "$BASE_URL/api/admin/audit-logs?resourceType=PatientRecord&resourceId=RECORD_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Create Staff User (Admin Only)
```bash
# Create Doctor
curl -X POST $BASE_URL/api/admin/staff \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "Dr. Jane Smith",
    "email": "jane.smith@medtech.com",
    "password": "password123",
    "phone": "+1234567890",
    "role": "doctor",
    "hospitalId": "HOSPITAL_ID"
  }'

# Create Nurse
curl -X POST $BASE_URL/api/admin/staff \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "Nurse Bob",
    "email": "bob.nurse@medtech.com",
    "password": "password123",
    "phone": "+1234567890",
    "role": "nurse",
    "hospitalId": "HOSPITAL_ID"
  }'

# Create Another Admin
curl -X POST $BASE_URL/api/admin/staff \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "Admin User",
    "email": "admin2@medtech.com",
    "password": "password123",
    "role": "admin"
  }'
```

## 8. Users

### List Users (Admin Only)
```bash
# All users
curl "$BASE_URL/api/users" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Filter by role
curl "$BASE_URL/api/users?role=doctor" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# With pagination
curl "$BASE_URL/api/users?role=patient&page=2&limit=20" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Get User
```bash
curl "$BASE_URL/api/users/USER_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### Update User
```bash
curl -X PUT $BASE_URL/api/users/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Updated Name",
    "phone": "+9876543210",
    "profilePhotoUrl": "https://example.com/photo.jpg"
  }'
```

### Update Online Status
```bash
curl -X PATCH $BASE_URL/api/users/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "status": "busy" }'
```

## 9. Files

### Get Upload URL
```bash
curl -X POST $BASE_URL/api/files/signed-url \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "fileName": "medical-report.pdf",
    "fileType": "application/pdf",
    "folder": "medical-records"
  }'

# Response includes uploadUrl and fileUrl
# Use uploadUrl to upload file directly to S3
```

### Upload File to S3 (using signed URL)
```bash
# First get the signed URL from the endpoint above
UPLOAD_URL="signed-url-from-previous-request"

# Then upload the file
curl -X PUT "$UPLOAD_URL" \
  -H "Content-Type: application/pdf" \
  --upload-file medical-report.pdf
```

### Get Download URL
```bash
curl "$BASE_URL/api/files/download-url?key=medical-records/uuid-filename.pdf" \
  -H "Authorization: Bearer $TOKEN"
```

## 10. Health Check

```bash
curl "$BASE_URL/api/health"
```

## Complete Flow Examples

### Complete Appointment Booking Flow
```bash
# 1. Patient registers
curl -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Patient","email":"p@ex.com","password":"pass123"}'

# 2. Patient logs in
TOKEN=$(curl -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"p@ex.com","password":"pass123"}' | jq -r '.token')

# 3. Search for doctors
DOCTOR_ID=$(curl "$BASE_URL/api/doctors?specialization=Cardiology" | jq -r '.doctors[0].userId._id')

# 4. Check doctor availability
curl "$BASE_URL/api/doctors/$DOCTOR_ID/availability?date=2024-12-20"

# 5. Book appointment
curl -X POST $BASE_URL/api/appointments/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"doctorId\":\"$DOCTOR_ID\",\"startAt\":\"2024-12-20T10:00:00Z\",\"endAt\":\"2024-12-20T10:30:00Z\"}"
```

### Complete Emergency Flow
```bash
# 1. Patient reports emergency
EMERGENCY_ID=$(curl -X POST $BASE_URL/api/emergencies/report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PATIENT_TOKEN" \
  -d '{"location":{"lat":40.7128,"lng":-74.0060},"severity":"high"}' | jq -r '.emergency._id')

# 2. Admin views emergencies
curl "$BASE_URL/api/emergencies" -H "Authorization: Bearer $ADMIN_TOKEN"

# 3. Admin assigns driver (if not auto-assigned)
curl -X PATCH $BASE_URL/api/emergencies/$EMERGENCY_ID/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d "{\"driverId\":\"$DRIVER_ID\"}"

# 4. Driver updates status to en_route
curl -X PATCH $BASE_URL/api/emergencies/$EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"status":"en_route"}'

# 5. Driver updates status to arrived
curl -X PATCH $BASE_URL/api/emergencies/$EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"status":"arrived"}'

# 6. Driver resolves emergency
curl -X PATCH $BASE_URL/api/emergencies/$EMERGENCY_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{"status":"resolved"}'
```

## Notes

- Replace `$BASE_URL`, `$TOKEN`, `$DOCTOR_ID`, etc. with actual values
- All timestamps should be in ISO 8601 format
- MongoDB IDs should be valid 24-character hex strings
- Rate limiting is applied - respect the limits to avoid 429 errors
- For WebSocket testing, use a WebSocket client library in your language of choice
