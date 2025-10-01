
# Database Schema Documentation 🗄️

Complete reference for the GroupScheduler PostgreSQL database schema using Prisma ORM.

## Table of Contents
- [Overview](#overview)
- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Tables](#tables)
- [Relationships](#relationships)
- [Indexes](#indexes)
- [Migrations](#migrations)
- [Queries](#queries)

---

## Overview

**Database:** PostgreSQL 14+  
**ORM:** Prisma 6.7.0  
**Schema Location:** `/prisma/schema.prisma`

### Design Principles
- Normalized structure (3NF)
- Foreign key constraints
- Indexed for performance
- Soft deletes (isArchived)
- UTC timestamps throughout

---

## Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│     User     │──────<│   Account    │       │   Session    │
│              │   1:N │              │       │              │
│  id (PK)     │       │  id (PK)     │       │  id (PK)     │
│  email       │       │  userId (FK) │       │  userId (FK) │
│  password    │       │  provider    │       │  token       │
│  firstName   │       │  ...         │       │  expires     │
└──────┬───────┘       └──────────────┘       └──────────────┘
       │
       │ 1:N (hosted rooms)
       │
┌──────▼───────┐       ┌──────────────────┐
│     Room     │──────<│   Participant    │
│              │   1:N │                  │
│  id (PK)     │       │  id (PK)         │
│  code (UQ)   │       │  roomId (FK)     │
│  title       │       │  userId (FK)     │──┐
│  hostId (FK) │       │  guestToken      │  │
│  windowStart │       │  name            │  │
│  windowEnd   │       │  isHost          │  │
│  hostTimeZone│       └──────────┬───────┘  │
│  expiresAt   │                  │          │
│  finalizedSlot│                 │ 1:N      │
│  isFinalized │                  │          │
│  isArchived  │       ┌──────────▼───────┐  │
└──────────────┘       │ AvailabilitySlot │  │
                       │                  │  │
                       │  id (PK)         │  │
                       │  roomId (FK)     │──┘
                       │  participantId   │
                       │  slotStart       │
                       │  slotEnd         │
                       └──────────────────┘

┌────────────────────┐
│ RoomCodeAttempt    │ (rate limiting)
│                    │
│  id (PK)           │
│  ipAddress         │
│  attempts          │
│  windowStart       │
└────────────────────┘

┌─────────────────────┐
│ VerificationToken   │ (NextAuth)
│                     │
│  identifier         │
│  token (UQ)         │
│  expires            │
└─────────────────────┘
```

---

## Tables

### User

Registered users (hosts and optional participants).

```prisma
model User {
  id            String    @id @default(cuid())
  firstName     String?
  email         String    @unique
  emailVerified DateTime?
  password      String
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts      Account[]
  sessions      Session[]
  hostedRooms   Room[]
  participants  Participant[]
}
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | String (cuid) | PK | Unique user identifier |
| `firstName` | String | Nullable | User's first name |
| `email` | String | Unique, Not Null | Login email |
| `emailVerified` | DateTime | Nullable | Email verification timestamp |
| `password` | String | Not Null | Bcrypt hashed password |
| `image` | String | Nullable | Profile image URL |
| `createdAt` | DateTime | Default now() | Account creation time |
| `updatedAt` | DateTime | Auto-update | Last modification time |

**Indexes:**
- `email` (unique index for fast lookups)

---

### Account

NextAuth social login accounts (currently unused, reserved for future).

```prisma
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}
```

**Purpose:** Supports OAuth providers (Google, GitHub, etc.) via NextAuth.

---

### Session

NextAuth session storage (currently unused with JWT strategy).

```prisma
model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Purpose:** Database sessions for NextAuth (alternative to JWT).

---

### Room

Scheduling rooms created by hosts.

```prisma
model Room {
  id                String    @id @default(cuid())
  code              String    @unique
  title             String
  description       String?
  hostTimeZone      String
  windowStart       DateTime
  windowEnd         DateTime
  granularityMinutes Int       @default(30)
  finalizedSlot     DateTime?
  isFinalized       Boolean   @default(false)
  isArchived        Boolean   @default(false)
  hostId            String
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  expiresAt         DateTime

  host              User              @relation(fields: [hostId], references: [id], onDelete: Cascade)
  participants      Participant[]
  availabilitySlots AvailabilitySlot[]
  
  @@index([code])
  @@index([hostId])
  @@index([expiresAt])
}
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | String (cuid) | PK | Unique room identifier |
| `code` | String | Unique, Not Null | 6-digit numeric code |
| `title` | String | Not Null | Room name/title |
| `description` | String | Nullable | Optional description |
| `hostTimeZone` | String | Not Null | IANA time zone (e.g., "America/New_York") |
| `windowStart` | DateTime | Not Null | Start of availability window (UTC) |
| `windowEnd` | DateTime | Not Null | End of availability window (UTC) |
| `granularityMinutes` | Int | Default 30 | Slot duration in minutes |
| `finalizedSlot` | DateTime | Nullable | Chosen meeting time (UTC) |
| `isFinalized` | Boolean | Default false | Whether room is finalized |
| `isArchived` | Boolean | Default false | Soft delete flag |
| `hostId` | String | FK to User | Room creator |
| `createdAt` | DateTime | Default now() | Creation timestamp |
| `updatedAt` | DateTime | Auto-update | Last modification |
| `expiresAt` | DateTime | Not Null | Auto-archive date (windowEnd + 5 days) |

**Business Logic:**
- `code` is generated as 6-digit numeric string
- `expiresAt = windowEnd + 5 days`
- `windowEnd - windowStart` must be ≤14 days
- Once `isFinalized = true`, room becomes read-only

**Indexes:**
- `code` (for fast joins)
- `hostId` (for user's rooms list)
- `expiresAt` (for cleanup queries)

---

### Participant

Represents a user (registered or guest) in a room.

```prisma
model Participant {
  id          String   @id @default(cuid())
  roomId      String
  userId      String?
  guestToken  String?
  name        String
  isHost      Boolean  @default(false)
  lastSeenAt  DateTime @default(now())
  createdAt   DateTime @default(now())

  room              Room               @relation(fields: [roomId], references: [id], onDelete: Cascade)
  user              User?              @relation(fields: [userId], references: [id], onDelete: Cascade)
  availabilitySlots AvailabilitySlot[]

  @@index([roomId])
  @@index([guestToken])
}
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | String (cuid) | PK | Unique participant ID |
| `roomId` | String | FK to Room, Not Null | Which room they're in |
| `userId` | String | FK to User, Nullable | If registered user |
| `guestToken` | String | Nullable | If guest user |
| `name` | String | Not Null | Display name |
| `isHost` | Boolean | Default false | True for room creator |
| `lastSeenAt` | DateTime | Default now() | Last activity timestamp |
| `createdAt` | DateTime | Default now() | Join timestamp |

**Types:**
- **Registered Participant:** `userId` is set, `guestToken` is null
- **Guest Participant:** `userId` is null, `guestToken` is set
- **Host:** `isHost = true` (always has userId)

**Indexes:**
- `roomId` (for room participant lists)
- `guestToken` (for guest re-identification)

---

### AvailabilitySlot

Individual time slots marked by participants.

```prisma
model AvailabilitySlot {
  id            String   @id @default(cuid())
  roomId        String
  participantId String
  slotStart     DateTime
  slotEnd       DateTime
  createdAt     DateTime @default(now())

  room        Room        @relation(fields: [roomId], references: [id], onDelete: Cascade)
  participant Participant @relation(fields: [participantId], references: [id], onDelete: Cascade)

  @@unique([participantId, slotStart])
  @@index([roomId])
  @@index([participantId])
}
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | String (cuid) | PK | Unique slot ID |
| `roomId` | String | FK to Room, Not Null | Which room |
| `participantId` | String | FK to Participant, Not Null | Who marked it |
| `slotStart` | DateTime | Not Null | Slot start time (UTC) |
| `slotEnd` | DateTime | Not Null | Slot end time (UTC) |
| `createdAt` | DateTime | Default now() | Creation timestamp |

**Constraints:**
- Unique constraint on `(participantId, slotStart)` prevents duplicate slots
- `slotEnd - slotStart` should equal room's `granularityMinutes`
- Slots must be within room's `windowStart` and `windowEnd`

**Indexes:**
- `roomId` (for fetching room's availability)
- `participantId` (for fetching user's availability)
- Unique index on `(participantId, slotStart)` (prevents duplicates)

---

### RoomCodeAttempt

Tracks room code entry attempts for rate limiting.

```prisma
model RoomCodeAttempt {
  id          String   @id @default(cuid())
  ipAddress   String
  attempts    Int      @default(1)
  windowStart DateTime @default(now())
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([ipAddress, windowStart])
}
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | String (cuid) | PK | Unique record ID |
| `ipAddress` | String | Not Null | Client IP address |
| `attempts` | Int | Default 1 | Number of attempts |
| `windowStart` | DateTime | Default now() | Start of 1-hour window |
| `createdAt` | DateTime | Default now() | Creation timestamp |
| `updatedAt` | DateTime | Auto-update | Last attempt timestamp |

**Rate Limit Logic:**
```typescript
// Find attempts in last hour
const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
const attempt = await prisma.roomCodeAttempt.findFirst({
  where: {
    ipAddress,
    windowStart: { gte: oneHourAgo }
  }
});

if (attempt && attempt.attempts >= 10) {
  throw new Error('Too many attempts');
}
```

**Cleanup:**
Periodically delete records older than 24 hours.

---

### VerificationToken

NextAuth email verification tokens (reserved for future).

```prisma
model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}
```

**Purpose:** Email verification and password reset flows.

---

## Relationships

### One-to-Many (1:N)

**User → Room**
- One user can host many rooms
- `Room.hostId` → `User.id`
- Cascade delete: Deleting user deletes their rooms

**User → Participant**
- One user can participate in many rooms
- `Participant.userId` → `User.id`
- Cascade delete: Deleting user removes participations

**Room → Participant**
- One room has many participants
- `Participant.roomId` → `Room.id`
- Cascade delete: Deleting room removes participants

**Room → AvailabilitySlot**
- One room has many slots
- `AvailabilitySlot.roomId` → `Room.id`
- Cascade delete: Deleting room removes slots

**Participant → AvailabilitySlot**
- One participant has many slots
- `AvailabilitySlot.participantId` → `Participant.id`
- Cascade delete: Removing participant removes their slots

### Nullable Relationships

**Participant.userId (Nullable)**
- Null for guest participants
- Set for registered users

**Participant.guestToken (Nullable)**
- Null for registered participants
- Set for guest users

---

## Indexes

### Primary Keys
All tables use `@id @default(cuid())` for unique identifiers.

### Unique Indexes
- `User.email`
- `Room.code`
- `Session.sessionToken`
- `Account.(provider, providerAccountId)`
- `AvailabilitySlot.(participantId, slotStart)`
- `VerificationToken.token`
- `VerificationToken.(identifier, token)`

### Performance Indexes
- `Room.code` (fast room lookups)
- `Room.hostId` (user's rooms)
- `Room.expiresAt` (cleanup queries)
- `Participant.roomId` (room participants)
- `Participant.guestToken` (guest re-identification)
- `AvailabilitySlot.roomId` (room availability)
- `AvailabilitySlot.participantId` (user availability)
- `RoomCodeAttempt.(ipAddress, windowStart)` (rate limiting)

---

## Migrations

### Initial Migration

```bash
cd app/
yarn prisma migrate dev --name init
```

### Generate Prisma Client

```bash
yarn prisma generate
```

### Apply Migrations (Production)

```bash
yarn prisma migrate deploy
```

### Reset Database (Development)

```bash
yarn prisma migrate reset
```

### View Migration Status

```bash
yarn prisma migrate status
```

---

## Common Queries

### Create Room with Host Participant

```typescript
const room = await prisma.room.create({
  data: {
    code: '123456',
    title: 'Team Sync',
    hostTimeZone: 'America/New_York',
    windowStart: new Date('2025-01-15T14:00:00Z'),
    windowEnd: new Date('2025-01-20T22:00:00Z'),
    expiresAt: new Date('2025-01-25T22:00:00Z'),
    hostId: 'user_id_here',
    participants: {
      create: {
        userId: 'user_id_here',
        name: 'John Doe',
        isHost: true
      }
    }
  },
  include: {
    participants: true
  }
});
```

### Get Room with All Data

```typescript
const room = await prisma.room.findUnique({
  where: { code: '123456' },
  include: {
    host: {
      select: {
        id: true,
        email: true,
        firstName: true
      }
    },
    participants: {
      include: {
        availabilitySlots: {
          orderBy: { slotStart: 'asc' }
        }
      }
    }
  }
});
```

### Update Participant Availability

```typescript
// Delete all existing slots for participant
await prisma.availabilitySlot.deleteMany({
  where: { participantId: 'participant_id' }
});

// Create new slots
await prisma.availabilitySlot.createMany({
  data: [
    {
      roomId: 'room_id',
      participantId: 'participant_id',
      slotStart: new Date('2025-01-15T14:00:00Z'),
      slotEnd: new Date('2025-01-15T14:30:00Z')
    },
    // ... more slots
  ]
});
```

### Calculate Top Overlaps

```typescript
const slots = await prisma.availabilitySlot.findMany({
  where: { roomId: 'room_id' },
  include: {
    participant: {
      select: { name: true }
    }
  }
});

// Group by slotStart
const grouped = slots.reduce((acc, slot) => {
  const key = slot.slotStart.toISOString();
  if (!acc[key]) acc[key] = [];
  acc[key].push(slot);
  return acc;
}, {} as Record<string, typeof slots>);

// Sort by participant count
const topOverlaps = Object.entries(grouped)
  .map(([time, slots]) => ({
    time: new Date(time),
    count: slots.length,
    participants: slots.map(s => s.participant.name)
  }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 10);
```

### Find Expired Rooms

```typescript
const expiredRooms = await prisma.room.findMany({
  where: {
    expiresAt: { lt: new Date() },
    isArchived: false
  }
});

// Archive them
await prisma.room.updateMany({
  where: {
    id: { in: expiredRooms.map(r => r.id) }
  },
  data: { isArchived: true }
});
```

### Rate Limit Check

```typescript
const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

const attempt = await prisma.roomCodeAttempt.findFirst({
  where: {
    ipAddress: '192.168.1.1',
    windowStart: { gte: oneHourAgo }
  }
});

if (!attempt) {
  // First attempt in this window
  await prisma.roomCodeAttempt.create({
    data: {
      ipAddress: '192.168.1.1',
      attempts: 1
    }
  });
} else if (attempt.attempts < 10) {
  // Increment attempts
  await prisma.roomCodeAttempt.update({
    where: { id: attempt.id },
    data: { attempts: attempt.attempts + 1 }
  });
} else {
  // Rate limited
  throw new Error('Too many attempts');
}
```

---

## Maintenance Tasks

### Cleanup Expired Rooms (Cron Job)

```sql
-- Archive expired rooms
UPDATE "Room"
SET "isArchived" = true
WHERE "expiresAt" < NOW() AND "isArchived" = false;

-- Or delete permanently (cascade deletes participants & slots)
DELETE FROM "Room"
WHERE "expiresAt" < NOW() - INTERVAL '30 days';
```

### Cleanup Rate Limit Records

```sql
DELETE FROM "RoomCodeAttempt"
WHERE "createdAt" < NOW() - INTERVAL '24 hours';
```

### Database Backup

```bash
# Backup
pg_dump -h localhost -U postgres group_scheduler > backup_$(date +%Y%m%d).sql

# Restore
psql -h localhost -U postgres group_scheduler < backup_20250101.sql
```

---

## Performance Monitoring

### Slow Query Log

```sql
-- Enable logging (postgresql.conf)
log_min_duration_statement = 1000  -- Log queries >1s

-- View stats
SELECT * FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

### Index Usage

```sql
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,  -- Number of index scans
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;
```

### Table Sizes

```sql
SELECT
  table_name,
  pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) AS size
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY pg_total_relation_size(quote_ident(table_name)) DESC;
```

---

For API usage, see [API.md](./API.md). For architecture details, see [ARCHITECTURE.md](./ARCHITECTURE.md).
