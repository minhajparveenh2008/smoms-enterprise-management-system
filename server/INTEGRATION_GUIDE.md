# SMOMS Backend Integration - Complete

## FILES CREATED

### Configuration
- `.env` - Environment variables (database, JWT, ML API URL)

### Middleware
- `middleware/auth.js` - JWT authentication and role-based authorization

### Routes (REST APIs)
- `routes/users.js` - Authentication (sign-in), user management
- `routes/machines.js` - Machine data and status
- `routes/sensorData.js` - Sensor readings + ML prediction integration
- `routes/tickets.js` - Maintenance tickets CRUD
- `routes/workOrders.js` - Work order management
- `routes/notifications.js` - User notifications
- `routes/auditLogs.js` - Audit trail
- `routes/predictions.js` - ML failure prediction endpoint

### Updated Files
- `server.js` - Added all route handlers and error middleware
- `db.js` - Updated to use environment variables
- `package.json` - Added dependencies: dotenv, bcryptjs, jsonwebtoken, axios

## API ENDPOINTS CREATED

### Authentication
- `POST /api/users/signin` - Login (returns JWT token)

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Machines
- `GET /api/machines` - Get all machines with latest sensor data
- `GET /api/machines/:id` - Get machine with latest sensor data
- `POST /api/machines` - Create machine
- `PUT /api/machines/:id` - Update machine status

### Sensor Data
- `GET /api/sensor-data/machine/:machineId` - Get sensor history
- `POST /api/sensor-data` - Record sensor data + get ML prediction
- `GET /api/sensor-data/prediction/:machineId` - Get latest prediction

### Tickets
- `GET /api/tickets` - Get all tickets
- `GET /api/tickets/user/:userId` - Get user's tickets
- `GET /api/tickets/:id` - Get ticket by ID
- `POST /api/tickets` - Create ticket
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket (Admin only)

### Work Orders
- `GET /api/work-orders` - Get all work orders
- `GET /api/work-orders/user/:userId` - Get user's work orders
- `GET /api/work-orders/:id` - Get work order by ID
- `POST /api/work-orders` - Create work order
- `PUT /api/work-orders/:id` - Update work order status

### Notifications
- `GET /api/notifications` - Get user's notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/:id/read` - Mark as read

### Audit Logs
- `GET /api/audit-logs` - Get all logs (Admin only)
- `GET /api/audit-logs/user/:userId` - Get user's logs
- `GET /api/audit-logs/module/:module` - Get logs by module
- `POST /api/audit-logs` - Create audit log

### Predictions (ML)
- `POST /api/predictions/predict-failure` - Get machine failure prediction
- `GET /api/predictions/health/:machineId` - Get machine health with prediction

## INTEGRATION FLOW

1. **Frontend Sign-In** → `POST /api/users/signin` → Returns JWT token
2. **Store Token** in localStorage/context
3. **Add Authorization Header** to all requests: `Authorization: Bearer <token>`
4. **Fetch Machine Data** → `GET /api/machines` → Display in dashboards
5. **Record Sensor Data** → `POST /api/sensor-data` → Backend calls ML API
6. **ML Prediction** in sensor_data table + response
7. **Fetch Tickets** → `GET /api/tickets` → Display in appropriate dashboards
8. **Create/Update Tickets** → `POST/PUT /api/tickets` → Save to MySQL
9. **Fetch Predictions** → `GET /api/predictions/health/:machineId` → Display in Machine Health
10. **Audit Trail** → All actions logged in audit_logs table

## DATABASE SCHEMA (Already exists)

Tables used:
- `users` - User credentials and roles
- `machines` - Machine inventory
- `machine_sensor_data` - Sensor readings + predictions
- `tickets` - Maintenance tickets
- `work_orders` - Work assignments
- `notifications` - User notifications
- `audit_logs` - Audit trail

Expected columns for sensor data:
```sql
machine_sensor_data:
- id (PK)
- machine_id (FK)
- temperature
- vibration
- pressure
- runtime_hours
- failure_prediction (0/1, from ML)
- failure_probability (0-1, from ML)
- prediction_status (NORMAL/FAILURE RISK)
- recorded_at
```

## ROLE-BASED ACCESS CONTROL

Roles: `Operator`, `Maintenance Engineer`, `Production Manager`, `Admin`

Protected Routes:
- Operators: Can view machines, create/update own tickets
- Engineers: Can view tickets, update assigned tickets
- Managers: Can create/update work orders, all tickets
- Admin: Full access to users, audit logs

## COMMANDS TO RUN

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Start Backend Server
```bash
npm start
# Or for development
npm run dev
```

### 3. Start ML API (in separate terminal)
```bash
cd C:\Users\MINHAJ PARVEEN.H\smoms-ml
python app.py
# Should start on http://localhost:5001
```

### 4. Start Frontend (in separate terminal)
```bash
cd C:\Users\MINHAJ PARVEEN.H\Desktop\research
npm run dev
# Should start on http://localhost:5173
```

## 5 INTEGRATION TESTS

### Test 1: Authentication Flow
```bash
# Sign in as operator
curl -X POST http://localhost:5000/api/users/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "priya.sharma@example.com",
    "password": "password123"
  }'
# Expected: Returns JWT token
# Store token in variable for next tests: TOKEN=<received_token>
```

### Test 2: Fetch Machines (requires token)
```bash
curl -X GET http://localhost:5000/api/machines \
  -H "Authorization: Bearer $TOKEN"
# Expected: Returns array of machines with sensor data
```

### Test 3: Record Sensor Data + ML Prediction
```bash
curl -X POST http://localhost:5000/api/sensor-data \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "machine_id": "MCH-101",
    "temperature": 72.5,
    "vibration": 3.2,
    "pressure": 45.0,
    "runtime_hours": 1240
  }'
# Expected: Returns sensor ID + ML prediction (failure_probability, status)
```

### Test 4: Fetch Machine Health with Prediction
```bash
curl -X GET http://localhost:5000/api/predictions/health/MCH-101 \
  -H "Authorization: Bearer $TOKEN"
# Expected: Returns machine data + sensor data + ML prediction
```

### Test 5: Create and Update Ticket
```bash
# Create ticket as operator
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "machine_id": "MCH-101",
    "reason": "Test maintenance",
    "category": "Maintenance",
    "priority": "High",
    "notes": "Excessive vibration detected"
  }'
# Expected: Returns ticket ID

# Get ticket ID from response, then update it
curl -X PUT http://localhost:5000/api/tickets/TKT-001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "In Progress",
    "assigned_engineer": "arjun.kumar@example.com",
    "notes": "Inspection started"
  }'
# Expected: Returns success message
```

## FRONTEND UPDATES NEEDED

The frontend can now:
1. Replace mock data with real API calls in dashboards
2. Use JWT token-based authentication
3. Show real-time machine predictions
4. Create/update tickets with backend persistence

No UI/component changes needed - all existing components remain intact.

## NOTES

- All passwords in MySQL should be hashed (currently plain text for testing)
- ML API must be running on port 5001
- Frontend must store JWT token after sign-in
- All API requests require Authorization header with JWT token
- Error responses include descriptive messages
- Database connection uses pool (mysql2) for better performance
