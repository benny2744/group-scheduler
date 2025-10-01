
# GroupScheduler API Documentation 🔌

Complete reference for all API endpoints in the GroupScheduler application.

## Table of Contents
- [Authentication](#authentication)
- [Rooms](#rooms)
- [Availability](#availability)
- [Participants](#participants)
- [Error Handling](#error-handling)

---

## Base URL

```
Development: http://localhost:3000/api
Production: https://yourdomain.com/api
```

## Authentication

### Sign Up

Create a new user account.

**Endpoint:** `POST /api/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John"
}
```

**Response:** `201 Created`
```json
{
  "id": "clxyz123",
  "email": "user@example.com",
  "firstName": "John",
  "createdAt": "2025-10-01T12:00:00.000Z"
}
```

**Errors:**
- `400` - Missing required fields
- `409` - Email already exists
- `500` - Server error

---

### Sign In

Authenticate using NextAuth credentials.

**Endpoint:** `POST /api/auth/callback/credentials`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "csrfToken": "..."
}
```

**Response:** `200 OK`
Returns session cookie.

**Errors:**
- `401` - Invalid credentials
- `500` - Server error

---

### Sign Out

**Endpoint:** `POST /api/auth/signout`

**Response:** `200 OK`
Clears session cookie.

---

### Get Session

**Endpoint:** `GET /api/auth/session`

**Response:** `200 OK`
```json
{
  "user": {
    "id": "clxyz123",
    "email": "user@example.com",
    "name": "John"
  },
  "expires": "2025-10-08T12:00:00.000Z"
}
```

---

## Rooms

### Create Room

Create a new scheduling room. **Requires authentication.**

**Endpoint:** `POST /api/rooms`

**Headers:**
```
Cookie: next-auth.session-token=...
```

**Request Body:**
```json
{
  "title": "Q1 Planning Meeting",
  "description": "Strategy session for next quarter",
  "hostTimeZone": "America/New_York",
  "windowStart": "2025-01-15T14:00:00.000Z",
  "windowEnd": "2025-01-20T22:00:00.000Z"
}
```

**Response:** `201 Created`
```json
{
  "id": "clroom123",
  "code": "123456",
  "title": "Q1 Planning Meeting",
  "description": "Strategy session for next quarter",
  "hostTimeZone": "America/New_York",
  "windowStart": "2025-01-15T14:00:00.000Z",
  "windowEnd": "2025-01-20T22:00:00.000Z",
  "granularityMinutes": 30,
  "finalizedSlot": null,
  "isFinalized": false,
  "isArchived": false,
  "hostId": "clxyz123",
  "expiresAt": "2025-01-25T22:00:00.000Z",
  "createdAt": "2025-10-01T12:00:00.000Z",
  "updatedAt": "2025-10-01T12:00:00.000Z"
}
```

**Validation:**
- `title` - Required, 1-200 characters
- `hostTimeZone` - Valid IANA time zone string
- `windowStart` - ISO 8601 date string
- `windowEnd` - Must be 1-14 days after windowStart

**Errors:**
- `400` - Invalid window (must be 1-14 days)
- `401` - Not authenticated
- `500` - Server error

---

### Join Room

Join an existing room with a code.

**Endpoint:** `POST /api/rooms/join`

**Request Body:**
```json
{
  "code": "123456",
  "name": "Alice Smith",
  "guestToken": "guest_1696176000000_abc123"
}
```

**Response:** `200 OK`
```json
{
  "room": {
    "id": "clroom123",
    "code": "123456",
    "title": "Q1 Planning Meeting",
    "hostTimeZone": "America/New_York",
    "windowStart": "2025-01-15T14:00:00.000Z",
    "windowEnd": "2025-01-20T22:00:00.000Z",
    "isFinalized": false
  },
  "participant": {
    "id": "clpart456",
    "roomId": "clroom123",
    "name": "Alice Smith",
    "guestToken": "guest_1696176000000_abc123",
    "isHost": false,
    "createdAt": "2025-10-01T12:00:00.000Z"
  }
}
```

**Rate Limiting:**
- 10 attempts per IP per hour
- Returns `429 Too Many Requests` when exceeded

**Errors:**
- `400` - Missing code or name
- `404` - Room not found or expired
- `429` - Too many attempts
- `500` - Server error

---

### Get Room Details

Get full room information including participants and availability.

**Endpoint:** `GET /api/rooms/[code]/details`

**Response:** `200 OK`
```json
{
  "id": "clroom123",
  "code": "123456",
  "title": "Q1 Planning Meeting",
  "description": "Strategy session for next quarter",
  "hostTimeZone": "America/New_York",
  "windowStart": "2025-01-15T14:00:00.000Z",
  "windowEnd": "2025-01-20T22:00:00.000Z",
  "granularityMinutes": 30,
  "finalizedSlot": null,
  "isFinalized": false,
  "isArchived": false,
  "host": {
    "id": "clxyz123",
    "firstName": "John",
    "email": "host@example.com"
  },
  "participants": [
    {
      "id": "clpart456",
      "name": "Alice Smith",
      "isHost": false,
      "lastSeenAt": "2025-10-01T12:05:00.000Z",
      "availabilitySlots": [
        {
          "id": "clslot789",
          "slotStart": "2025-01-15T14:00:00.000Z",
          "slotEnd": "2025-01-15T14:30:00.000Z"
        }
      ]
    }
  ],
  "createdAt": "2025-10-01T12:00:00.000Z",
  "updatedAt": "2025-10-01T12:05:00.000Z",
  "expiresAt": "2025-01-25T22:00:00.000Z"
}
```

**Errors:**
- `404` - Room not found
- `500` - Server error

---

### Finalize Room

Lock in a selected time slot. **Host only.**

**Endpoint:** `POST /api/rooms/[code]/finalize`

**Headers:**
```
Cookie: next-auth.session-token=...
```

**Request Body:**
```json
{
  "finalizedSlot": "2025-01-16T14:00:00.000Z"
}
```

**Response:** `200 OK`
```json
{
  "id": "clroom123",
  "code": "123456",
  "finalizedSlot": "2025-01-16T14:00:00.000Z",
  "isFinalized": true,
  "updatedAt": "2025-10-01T12:10:00.000Z"
}
```

**Errors:**
- `400` - Missing finalizedSlot
- `401` - Not authenticated
- `403` - Not the host
- `404` - Room not found
- `409` - Room already finalized
- `500` - Server error

---

### Delete Room

Permanently delete a room. **Host only.**

**Endpoint:** `DELETE /api/rooms/[code]/delete`

**Headers:**
```
Cookie: next-auth.session-token=...
```

**Response:** `200 OK`
```json
{
  "message": "Room deleted successfully"
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Not the host
- `404` - Room not found
- `500` - Server error

---

## Availability

### Update Availability

Add or remove availability slots for a participant.

**Endpoint:** `POST /api/rooms/[code]/availability`

**Request Body:**
```json
{
  "participantId": "clpart456",
  "slots": [
    {
      "slotStart": "2025-01-15T14:00:00.000Z",
      "slotEnd": "2025-01-15T14:30:00.000Z"
    },
    {
      "slotStart": "2025-01-15T14:30:00.000Z",
      "slotEnd": "2025-01-15T15:00:00.000Z"
    }
  ]
}
```

**Response:** `200 OK`
```json
{
  "message": "Availability updated",
  "slots": [
    {
      "id": "clslot789",
      "participantId": "clpart456",
      "slotStart": "2025-01-15T14:00:00.000Z",
      "slotEnd": "2025-01-15T14:30:00.000Z",
      "createdAt": "2025-10-01T12:05:00.000Z"
    },
    {
      "id": "clslot790",
      "participantId": "clpart456",
      "slotStart": "2025-01-15T14:30:00.000Z",
      "slotEnd": "2025-01-15T15:00:00.000Z",
      "createdAt": "2025-10-01T12:05:00.000Z"
    }
  ]
}
```

**Notes:**
- Replaces all existing slots for the participant
- Empty `slots` array clears all availability
- Slots must be within room's window

**Errors:**
- `400` - Invalid slots or participant
- `404` - Room or participant not found
- `409` - Room already finalized
- `500` - Server error

---

### Delete Availability

Clear all availability for a participant.

**Endpoint:** `DELETE /api/rooms/[code]/availability`

**Request Body:**
```json
{
  "participantId": "clpart456"
}
```

**Response:** `200 OK`
```json
{
  "message": "Availability cleared",
  "deletedCount": 5
}
```

**Errors:**
- `400` - Missing participantId
- `404` - Participant not found
- `500` - Server error

---

## Participants

Participant data is managed through the Availability endpoints. No separate participant CRUD operations are exposed.

### Participant Object

```typescript
interface Participant {
  id: string;
  roomId: string;
  userId?: string | null;      // Only for registered users
  guestToken?: string | null;  // Only for guests
  name: string;
  isHost: boolean;
  lastSeenAt: Date;
  createdAt: Date;
  availabilitySlots: AvailabilitySlot[];
}
```

---

## Error Handling

### Error Response Format

All errors return JSON in this format:

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Created |
| `400` | Bad Request (validation error) |
| `401` | Unauthorized (not logged in) |
| `403` | Forbidden (not allowed) |
| `404` | Not Found |
| `409` | Conflict (duplicate or already finalized) |
| `429` | Too Many Requests (rate limited) |
| `500` | Internal Server Error |

### Common Error Codes

| Code | Description |
|------|-------------|
| `UNAUTHORIZED` | Not authenticated |
| `FORBIDDEN` | Not authorized for this action |
| `NOT_FOUND` | Resource doesn't exist |
| `VALIDATION_ERROR` | Invalid input data |
| `RATE_LIMITED` | Too many requests |
| `ROOM_FINALIZED` | Cannot modify finalized room |
| `ROOM_EXPIRED` | Room has expired |
| `INVALID_WINDOW` | Window must be 1-14 days |

---

## Rate Limiting

### Room Code Attempts

**Limit:** 10 attempts per IP per hour

**Endpoint:** `POST /api/rooms/join`

**Response when exceeded:**
```json
{
  "error": "Too many room code attempts. Please try again in 1 hour.",
  "code": "RATE_LIMITED",
  "retryAfter": 3600
}
```

**Implementation:**
Rate limiting is tracked in the `RoomCodeAttempt` table:
```typescript
{
  ipAddress: string;
  attempts: number;
  windowStart: Date;
}
```

---

## Real-Time Updates

### Polling Strategy

The application uses **polling** instead of WebSockets for real-time updates.

**Interval:** Every 3 seconds

**Endpoint:** `GET /api/rooms/[code]/details`

**Client Implementation:**
```typescript
useEffect(() => {
  const interval = setInterval(async () => {
    const response = await fetch(`/api/rooms/${code}/details`);
    if (response.ok) {
      const updatedRoom = await response.json();
      setRoom(updatedRoom);
    }
  }, 3000);
  
  return () => clearInterval(interval);
}, [code]);
```

**Benefits:**
- Simple implementation
- No WebSocket infrastructure needed
- Works through firewalls/proxies
- Automatic reconnection

**Considerations:**
- 3-second delay in updates
- Increased server load with many users
- Not truly "real-time" (near real-time)

---

## Data Models

### Room

```typescript
interface Room {
  id: string;
  code: string;                // 6-digit numeric code
  title: string;
  description?: string | null;
  hostTimeZone: string;        // IANA time zone
  windowStart: Date;
  windowEnd: Date;
  granularityMinutes: number;  // Default: 30
  finalizedSlot?: Date | null;
  isFinalized: boolean;
  isArchived: boolean;
  hostId: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;             // windowEnd + 5 days
}
```

### AvailabilitySlot

```typescript
interface AvailabilitySlot {
  id: string;
  roomId: string;
  participantId: string;
  slotStart: Date;
  slotEnd: Date;
  createdAt: Date;
}
```

### User

```typescript
interface User {
  id: string;
  firstName?: string | null;
  email: string;
  emailVerified?: Date | null;
  password: string;            // Hashed with bcrypt
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Example Workflows

### Complete Host Workflow

```bash
# 1. Sign up
POST /api/signup
{
  "email": "host@example.com",
  "password": "SecurePass123!",
  "firstName": "John"
}

# 2. Sign in (handled by NextAuth)
# Cookie is set automatically

# 3. Create room
POST /api/rooms
{
  "title": "Team Sync",
  "hostTimeZone": "America/New_York",
  "windowStart": "2025-01-15T14:00:00.000Z",
  "windowEnd": "2025-01-17T22:00:00.000Z"
}
# Returns: { code: "123456", ... }

# 4. Share code "123456" with participants

# 5. Monitor room (poll every 3 seconds)
GET /api/rooms/123456/details

# 6. Add own availability
POST /api/rooms/123456/availability
{
  "participantId": "clpart123",
  "slots": [...]
}

# 7. Finalize when ready
POST /api/rooms/123456/finalize
{
  "finalizedSlot": "2025-01-16T14:00:00.000Z"
}
```

### Complete Participant Workflow

```bash
# 1. Join room (no authentication needed)
POST /api/rooms/join
{
  "code": "123456",
  "name": "Alice Smith",
  "guestToken": "guest_1696176000000_abc123"
}
# Returns: { participant: { id: "clpart456", ... }, ... }

# 2. Monitor room (poll every 3 seconds)
GET /api/rooms/123456/details

# 3. Add availability
POST /api/rooms/123456/availability
{
  "participantId": "clpart456",
  "slots": [
    {
      "slotStart": "2025-01-15T14:00:00.000Z",
      "slotEnd": "2025-01-15T14:30:00.000Z"
    }
  ]
}

# 4. Edit availability
POST /api/rooms/123456/availability
{
  "participantId": "clpart456",
  "slots": [
    {
      "slotStart": "2025-01-15T15:00:00.000Z",
      "slotEnd": "2025-01-15T15:30:00.000Z"
    }
  ]
}

# 5. Clear availability
DELETE /api/rooms/123456/availability
{
  "participantId": "clpart456"
}
```

---

## Testing with cURL

### Create a room
```bash
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=YOUR_SESSION_TOKEN" \
  -d '{
    "title": "Test Meeting",
    "hostTimeZone": "America/New_York",
    "windowStart": "2025-01-15T14:00:00.000Z",
    "windowEnd": "2025-01-17T22:00:00.000Z"
  }'
```

### Join a room
```bash
curl -X POST http://localhost:3000/api/rooms/join \
  -H "Content-Type: application/json" \
  -d '{
    "code": "123456",
    "name": "Test User",
    "guestToken": "guest_test_token"
  }'
```

### Get room details
```bash
curl http://localhost:3000/api/rooms/123456/details
```

---

## Security Considerations

### Authentication
- NextAuth.js handles session management
- Passwords hashed with bcrypt (10 rounds)
- Session tokens stored in HTTP-only cookies
- CSRF protection enabled

### Rate Limiting
- Room code attempts limited per IP
- Consider adding rate limits to other endpoints in production

### Input Validation
- All inputs sanitized and validated
- Prisma provides SQL injection protection
- Time zone strings validated against IANA database

### Guest Tokens
- Stored in localStorage (client-side only)
- Not exposed in URLs
- Used for re-identification only
- Cannot be used to impersonate registered users

---

For more details on implementation, see [ARCHITECTURE.md](./ARCHITECTURE.md) and [DEVELOPMENT.md](./DEVELOPMENT.md).
