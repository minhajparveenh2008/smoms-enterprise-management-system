# SMOMS Rectification - Implementation Complete

## Summary of Changes

### 1. Database Schema Enhancements
**File:** `server/migrations/001_add_rectification_columns.sql`

New columns added to `tickets` table:
- `closed_at` - Timestamp when ticket is closed
- `rejection_reason` - Text field for rejection reason
- `rejection_by` - User ID of who rejected
- `rejection_type` - 'engineer' or 'operator' to distinguish rejection types
- `sla_deadline` - When SLA expires
- `sla_status` - Current SLA status (NORMAL, AT_RISK, OVERDUE, CRITICAL, COMPLETED)

Enhanced `notifications` table:
- Added `related_ticket_id` to link notifications to tickets
- Added indexes for performance

Enhanced `audit_logs` table:
- Added `related_ticket_id` for tracking ticket changes
- Added indexes for filtering

### 2. Backend Utilities
**File:** `server/utils/helpers.js`

Helper functions:
- `calculateSLADeadline()` - Calculates SLA expiry based on priority
- `calculateSLAStatus()` - Returns SLA status (NORMAL, AT_RISK, OVERDUE, CRITICAL)
- `getEngineerWithLowestWorkload()` - Fair queue assignment algorithm
- `createAuditLog()` - Creates audit trail entries
- `createNotification()` - Creates user notifications

SLA Configuration (in hours):
- High Priority: 4 hours
- Medium Priority: 8 hours
- Low Priority: 24 hours

### 3. API Routes - Enhanced Versions

#### Tickets (V2) - `server/routes/ticketsV2.js`
**New Endpoints:**

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/tickets?status=Pending&priority=High&page=1` | Any | Get all with filters |
| GET | `/api/tickets/:id` | Any | Get ticket with SLA info |
| POST | `/api/tickets` | Operator, Manager, Admin | Create + auto-assign to engineer with lowest workload |
| PUT | `/api/tickets/:id/accept` | Engineer | Accept ticket (→ In Progress) |
| PUT | `/api/tickets/:id/reject` | Engineer | Reject with reason (→ Open for reassignment) |
| PUT | `/api/tickets/:id/resolve` | Engineer | Mark resolved |
| PUT | `/api/tickets/:id/operator-reject` | Operator | Reject invalid ticket (→ Rejected) |
| PUT | `/api/tickets/:id/reassign` | Manager, Admin | Reassign rejected ticket to different engineer |
| PUT | `/api/tickets/:id/close` | Manager, Admin, Engineer | Close with timestamp |
| GET | `/api/tickets/:id/sla` | Any | Get SLA status (with warning flag) |

**Key Features:**
- Fair queue assignment (lowest active workload)
- Distinction between engineer rejection (→ Open) and operator rejection (→ Rejected)
- Manager can only reassign operator-rejected tickets
- SLA calculation and status tracking
- All actions create audit logs and notifications

#### Machines (V2) - `server/routes/machinesV2.js`
**New Endpoints:**

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/machines?status=Running&type=CNC&page=1` | Any | Get all with filters |
| GET | `/api/machines/:id` | Any | Get single machine with latest ML prediction |
| POST | `/api/machines` | Admin | Create machine |
| PUT | `/api/machines/:id` | Admin, Manager | Update machine status/type/name |
| DELETE | `/api/machines/:id` | Admin | Delete machine (only if no active tickets) |
| GET | `/api/machines/status/summary` | Any | Summary of machines by status |

**Key Features:**
- Filtering by status and type
- Delete protection (checks active tickets)
- Cascading delete for sensor data
- Audit logging for all changes

#### Notifications (V2) - `server/routes/notificationsV2.js`
**New Endpoints:**

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications?read=false&page=1` | User | Get notifications with read/unread filter |
| GET | `/api/notifications/count/unread` | User | Get unread count |
| POST | `/api/notifications` | Internal | Create notification |
| PUT | `/api/notifications/:id/read` | User | Mark single as read |
| PUT | `/api/notifications/all/read` | User | Mark all as read |
| PUT | `/api/notifications/:id/unread` | User | Mark as unread |
| DELETE | `/api/notifications/:id` | User | Delete notification |

**Key Features:**
- Read/unread status tracking
- Linked to tickets via `related_ticket_id`
- Filtering by date and read status
- Bulk operations (mark all as read)

#### Audit Logs (V2) - `server/routes/auditLogsV2.js`
**New Endpoints:**

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/audit-logs?user_id=5&module=Tickets` | Admin | Get all logs with filters |
| GET | `/api/audit-logs/user/:userId` | Admin | Get logs for specific user |
| GET | `/api/audit-logs/ticket/:ticketId` | User | Get history for specific ticket |
| GET | `/api/audit-logs/module/:module` | Admin | Get logs for specific module |
| POST | `/api/audit-logs` | Internal | Create audit log entry |
| GET | `/api/audit-logs/summary/activity` | Admin | Get activity summary (last 30 days) |

**Tracked Actions:**
- Ticket creation, acceptance, rejection, resolution, closure
- Engineer rejection (with reason)
- Operator rejection (with reason)
- Manager reassignment (old/new engineer, reason)
- Machine add/delete/update
- All timestamp-based

### 4. Role-Based Workflows

#### Operator
- Create tickets
- Mark tickets as "Rejected" if invalid
- View own tickets
- View notifications

#### Maintenance Engineer
- View assigned tickets
- Accept ticket (→ In Progress)
- Reject ticket with reason (→ Open, unassigned, for reassignment)
- Resolve ticket
- Update progress
- View notifications

#### Production Manager
- View all tickets
- Reassign rejected tickets (only after operator rejection)
- Close tickets
- Add/update machines
- View audit logs (partial)

#### Admin
- Full access to all tickets
- Add/Delete machines
- View all audit logs
- Manage users
- Reassign any rejected ticket

### 5. Notification Types

| Type | Trigger | Recipients |
|------|---------|-----------|
| assignment | Ticket assigned | Engineer |
| update | Ticket status changed | Ticket raiser |
| resolved | Ticket resolved | Ticket raiser |
| rejection | Engineer rejected | Manager, Admin |
| operator_rejection | Operator rejected | Assigned engineer |
| reassignment | Ticket reassigned | New engineer |

### 6. SLA & Escalation

Real-time SLA calculation:
```
NORMAL:      > 2 hours remaining
AT_RISK:     1-2 hours remaining
CRITICAL:    < 1 hour remaining
OVERDUE:     Time expired
COMPLETED:   Ticket closed/resolved
```

Display Example:
```
Ticket #TKT-001
Status: In Progress
Priority: High
SLA Status: ⚠ AT_RISK — Manager Attention Required
Time Remaining: 0.5 hours
```

---

## Installation & Testing

### Step 1: Apply Database Migration

```sql
-- Connect to MySQL and run:
USE smoms_db;
SOURCE /path/to/server/migrations/001_add_rectification_columns.sql;
```

Or manually run the ALTER TABLE statements.

### Step 2: Restart Backend

```bash
cd C:\Users\MINHAJ PARVEEN.H\Desktop\research\server
npm install  # if needed
npm start
```

### Step 3: Test Workflows

---

## Manual Test Checklist

### Test 1: Fair Queue Assignment
```bash
# As Operator, create 2 tickets
curl -X POST http://localhost:5000/api/tickets \
  -H "Authorization: Bearer $TOKEN_OPERATOR" \
  -H "Content-Type: application/json" \
  -d '{
    "machine_id": "MCH-101",
    "reason": "Test 1",
    "priority": "High"
  }'

# Verify:
# ✅ Ticket assigned to engineer with lowest workload
# ✅ Engineer receives notification
# ✅ Audit log created
```

### Test 2: Engineer Rejection (→ Open)
```bash
# As Engineer, reject assigned ticket
curl -X PUT http://localhost:5000/api/tickets/TKT-001/reject \
  -H "Authorization: Bearer $TOKEN_ENGINEER" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Need more info about issue"}'

# Verify:
# ✅ Ticket status = Open
# ✅ assigned_engineer = NULL
# ✅ rejection_type = 'engineer'
# ✅ Manager/Admin notified
# ✅ Audit log shows rejection details
```

### Test 3: Operator Rejection (→ Rejected)
```bash
# As Operator, reject invalid ticket
curl -X PUT http://localhost:5000/api/tickets/TKT-001/operator-reject \
  -H "Authorization: Bearer $TOKEN_OPERATOR" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Not a real issue, user misunderstanding"}'

# Verify:
# ✅ Ticket status = Rejected
# ✅ rejection_type = 'operator'
# ✅ Engineer notified of rejection
```

### Test 4: Manager Reassignment (Only Rejected)
```bash
# As Manager, try to reassign non-rejected ticket
curl -X PUT http://localhost:5000/api/tickets/TKT-002/reassign \
  -H "Authorization: Bearer $TOKEN_MANAGER" \
  -H "Content-Type: application/json" \
  -d '{"new_engineer_id": 2, "reason": "Better fit"}'

# Verify:
# ✅ Returns 403 (Can only reassign operator-rejected)

# Now reassign a rejected ticket
curl -X PUT http://localhost:5000/api/tickets/TKT-001/reassign \
  -H "Authorization: Bearer $TOKEN_MANAGER" \
  -H "Content-Type: application/json" \
  -d '{"new_engineer_id": 2, "reason": "Assigning to more experienced engineer"}'

# Verify:
# ✅ Ticket status = Pending
# ✅ assigned_engineer = 2
# ✅ rejection fields cleared
# ✅ New engineer notified
# ✅ Audit log shows: old_engineer → new_engineer
```

### Test 5: Ticket Closure with Timestamp
```bash
# As Manager, close resolved ticket
curl -X PUT http://localhost:5000/api/tickets/TKT-001/close \
  -H "Authorization: Bearer $TOKEN_MANAGER"

# Verify:
# ✅ Ticket status = Closed
# ✅ closed_at = NOW() timestamp
# ✅ closed_at ≠ created_at
```

### Test 6: SLA Calculation
```bash
# Get SLA info
curl -X GET http://localhost:5000/api/tickets/TKT-001/sla \
  -H "Authorization: Bearer $TOKEN"

# Expected response:
{
  "ticket_id": "TKT-001",
  "priority": "High",
  "status": "In Progress",
  "created_at": "2026-08-14T10:00:00Z",
  "sla_deadline": "2026-08-14T14:00:00Z",
  "sla_status": "AT_RISK",
  "warning": true
}

# Verify:
# ✅ sla_status changes as time progresses (NORMAL → AT_RISK → CRITICAL → OVERDUE)
```

### Test 7: Notifications Read/Unread
```bash
# Get unread notifications
curl -X GET http://localhost:5000/api/notifications?read=false \
  -H "Authorization: Bearer $TOKEN"

# Mark as read
curl -X PUT http://localhost:5000/api/notifications/5/read \
  -H "Authorization: Bearer $TOKEN"

# Verify notification no longer in unread list
curl -X GET http://localhost:5000/api/notifications?read=false \
  -H "Authorization: Bearer $TOKEN"

# Verify:
# ✅ Notification with id=5 no longer returned
```

### Test 8: Machine Add/Delete
```bash
# Add machine
curl -X POST http://localhost:5000/api/machines \
  -H "Authorization: Bearer $TOKEN_ADMIN" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "MCH-105",
    "name": "Test Lathe",
    "type": "Lathe",
    "status": "Running"
  }'

# Verify:
# ✅ Machine added to DB
# ✅ Audit log created

# Delete machine (with no active tickets)
curl -X DELETE http://localhost:5000/api/machines/MCH-105 \
  -H "Authorization: Bearer $TOKEN_ADMIN"

# Verify:
# ✅ Machine deleted
# ✅ Audit log shows deletion

# Try delete with active tickets
curl -X DELETE http://localhost:5000/api/machines/MCH-101 \
  -H "Authorization: Bearer $TOKEN_ADMIN"

# Verify:
# ✅ Returns 403 with active_tickets count
```

### Test 9: Filtering
```bash
# Filter tickets by status
curl -X GET "http://localhost:5000/api/tickets?status=In%20Progress" \
  -H "Authorization: Bearer $TOKEN"

# Filter machines by status
curl -X GET "http://localhost:5000/api/machines?status=Running" \
  -H "Authorization: Bearer $TOKEN"

# Verify:
# ✅ Only matching records returned
```

### Test 10: Audit Logs & History
```bash
# Get audit log for specific ticket
curl -X GET http://localhost:5000/api/audit-logs/ticket/TKT-001 \
  -H "Authorization: Bearer $TOKEN_ENGINEER"

# Verify:
# ✅ All ticket actions in chronological order
# ✅ Each action shows: user, action, timestamp
```

---

## Files Modified/Created

### New Files Created:
1. `server/migrations/001_add_rectification_columns.sql` - Database schema
2. `server/utils/helpers.js` - Utility functions
3. `server/routes/ticketsV2.js` - Enhanced tickets API
4. `server/routes/machinesV2.js` - Enhanced machines API
5. `server/routes/notificationsV2.js` - Enhanced notifications API
6. `server/routes/auditLogsV2.js` - Enhanced audit logs API

### Files Modified:
1. `server/server.js` - Updated to use V2 routes

### Files NOT Changed (Preserved):
- All frontend components and pages
- ML API integration
- User authentication
- Work orders, sensor data routes
- Package.json (no new dependencies needed)

---

## Running the Application

```bash
# Terminal 1 - Database
# Ensure MySQL is running and migration is applied

# Terminal 2 - Backend
cd C:\Users\MINHAJ PARVEEN.H\Desktop\research\server
npm start

# Terminal 3 - ML API
cd C:\Users\MINHAJ PARVEEN.H\smoms-ml
python app.py

# Terminal 4 - Frontend
cd C:\Users\MINHAJ PARVEEN.H\Desktop\research
npm run dev
```

---

## Architecture Unchanged ✓

```
React Frontend (unchanged)
         ↓
Node/Express Backend (enhanced)
         ↓
   MySQL Database (schema extended)
   
And for ML:
   Node/Express
         ↓
   Flask ML API :5001 (unchanged)
         ↓
   Trained Model (unchanged)
```

All existing functionality preserved. Only added new features and enhanced existing endpoints.
