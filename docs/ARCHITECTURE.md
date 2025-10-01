
# GroupScheduler Architecture Guide 🏗️

Deep dive into the technical architecture, design decisions, and system components of GroupScheduler.

## Table of Contents
- [System Overview](#system-overview)
- [Technology Stack](#technology-stack)
- [Architecture Patterns](#architecture-patterns)
- [Data Flow](#data-flow)
- [Component Structure](#component-structure)
- [Design Decisions](#design-decisions)
- [Performance Considerations](#performance-considerations)
- [Security Architecture](#security-architecture)

---

## System Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client Browser                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Next.js    │  │   React      │  │   Tailwind   │ │
│  │   Frontend   │  │  Components  │  │     CSS      │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                         │                               │
│                    HTTP/Polling                         │
└─────────────────────────┼───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│                   Next.js Server                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  API Routes  │  │   NextAuth   │  │     SSR      │ │
│  │   (REST)     │  │  (Auth)      │  │   (Pages)    │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘ │
│         │                  │                            │
│         └──────────────────┼────────────────────────────┤
│                            │                            │
│                     ┌──────▼───────┐                    │
│                     │    Prisma    │                    │
│                     │  ORM Client  │                    │
│                     └──────┬───────┘                    │
└────────────────────────────┼────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────┐
│                   PostgreSQL Database                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │    Users     │  │    Rooms     │  │ Availability │ │
│  │  Accounts    │  │ Participants │  │    Slots     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Request Flow

```
User Action → React Component → API Route → Prisma → PostgreSQL
     ↓                                              ↓
    UI Update ←─────── Response ←─────── Data ←────┘
```

---

## Technology Stack

### Frontend Layer

**Next.js 14 (App Router)**
- Server-side rendering (SSR) for SEO and performance
- Client-side routing for SPA-like experience
- API routes for backend endpoints
- File-based routing system

**React 18**
- Component-based UI architecture
- Hooks for state management (useState, useEffect, custom hooks)
- Context API for global state (SessionProvider)
- Client/Server component separation

**Tailwind CSS**
- Utility-first CSS framework
- Custom design system
- Responsive breakpoints
- Dark mode support (future)

**shadcn/ui**
- Accessible component library
- Built on Radix UI primitives
- Customizable with Tailwind
- ARIA-compliant

**Additional Libraries**
- `date-fns`: Date manipulation and formatting
- `sonner`: Toast notifications
- `lucide-react`: Icon library
- `framer-motion`: Animations (optional)

### Backend Layer

**Next.js API Routes**
- RESTful API design
- Serverless function deployment ready
- Built-in request/response handling
- Middleware support

**NextAuth.js v4**
- Authentication framework
- JWT session strategy
- Credentials provider (email/password)
- Prisma adapter for database integration

**Prisma ORM**
- Type-safe database client
- Schema-first development
- Migration management
- Query optimization

### Database Layer

**PostgreSQL 14+**
- Relational database
- ACID compliance
- Full-text search capability (future)
- JSON column support

**Schema Design**
- Normalized structure
- Foreign key constraints
- Indexes for performance
- Soft deletes for archiving

### DevOps & Tooling

**TypeScript**
- Static type checking
- Enhanced IDE support
- Self-documenting code
- Reduced runtime errors

**ESLint + Prettier**
- Code quality enforcement
- Consistent formatting
- Pre-commit hooks (recommended)

**Git**
- Version control
- Feature branch workflow
- Conventional commits

---

## Architecture Patterns

### 1. App Router (Next.js 14)

**Directory Structure Pattern**
```
app/
├── (auth)/           # Route group (no URL segment)
│   ├── login/
│   └── signup/
├── dashboard/        # Protected route
├── room/
│   ├── create/
│   └── [code]/      # Dynamic route
├── api/             # API routes
│   ├── rooms/
│   └── auth/
├── layout.tsx       # Root layout
└── page.tsx         # Root page
```

**Server vs Client Components**
- Default: Server Components (better performance)
- Use `'use client'` directive for:
  - State management
  - Event handlers
  - Browser APIs
  - Hooks (useState, useEffect)

**Example:**
```tsx
// Server Component (default)
export default async function RoomPage({ params }: { params: { code: string } }) {
  const room = await prisma.room.findUnique({
    where: { code: params.code }
  });
  
  return <RoomClient room={room} />;
}

// Client Component
'use client';
export default function RoomClient({ room }: { room: Room }) {
  const [availability, setAvailability] = useState([]);
  // ... client-side logic
}
```

### 2. Separation of Concerns

**Component Hierarchy**
```
Page (Server Component)
  └─> Client Wrapper (Client Component)
      ├─> Business Logic (Hooks)
      ├─> Presentational Components
      └─> UI Library Components
```

**File Organization**
```
room/[code]/
├── page.tsx                    # Server component entry
└── _components/
    ├── room-client.tsx         # Main client wrapper
    ├── weekly-calendar.tsx     # Calendar UI
    ├── dashboard-metrics.tsx   # Metrics display
    └── participants-list.tsx   # Participants UI
```

### 3. Data Fetching Strategies

**Server-Side Fetching** (Preferred)
```tsx
// In Server Component
async function getData() {
  const room = await prisma.room.findUnique(...);
  return room;
}

export default async function Page() {
  const data = await getData();
  return <ClientComponent data={data} />;
}
```

**Client-Side Polling** (Real-time updates)
```tsx
// In Client Component
useEffect(() => {
  const interval = setInterval(async () => {
    const res = await fetch('/api/rooms/123/details');
    const data = await res.json();
    setRoom(data);
  }, 3000);
  
  return () => clearInterval(interval);
}, []);
```

### 4. API Route Pattern

**Standard Structure**
```tsx
// api/rooms/route.ts
export async function GET(request: NextRequest) {
  // 1. Authentication check
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // 2. Input validation
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
  }
  
  // 3. Business logic
  const room = await prisma.room.findUnique({ where: { id } });
  
  // 4. Response
  return NextResponse.json(room);
}

export async function POST(request: NextRequest) {
  // Similar structure...
}
```

### 5. Authentication Pattern

**Session Management**
- JWT-based sessions
- HTTP-only cookies
- Server-side validation

**Protected Routes**
```tsx
// middleware.ts (optional)
export { default } from 'next-auth/middleware';

export const config = {
  matcher: ['/dashboard/:path*', '/room/create'],
};
```

**Client-Side Protection**
```tsx
'use client';
import { useSession } from 'next-auth/react';

export default function ProtectedComponent() {
  const { data: session, status } = useSession();
  
  if (status === 'loading') return <Loading />;
  if (!session) return <Unauthorized />;
  
  return <Content />;
}
```

---

## Data Flow

### Room Creation Flow

```
1. User fills form → 2. Submit (client) → 3. POST /api/rooms
                                                    ↓
                                             4. Validate session
                                                    ↓
                                             5. Generate code
                                                    ↓
                                             6. Create room (Prisma)
                                                    ↓
                                             7. Create host participant
                                                    ↓
8. Redirect to room ← 9. Return room data ← 10. Success response
```

### Availability Selection Flow

```
1. User drags on calendar → 2. Update local state (optimistic)
                                        ↓
                                 3. Debounce (500ms)
                                        ↓
                          4. POST /api/rooms/[code]/availability
                                        ↓
                        5. Delete old slots + Insert new slots
                                        ↓
6. Update UI (confirmed) ← 7. Return saved slots ← 8. Transaction commit
                                        ↓
                           9. Other users poll and receive update
```

### Real-Time Update Flow

```
Client A                    Server                    Client B
   │                          │                          │
   │──(1) POST availability──▶│                          │
   │                          │                          │
   │◀─(2) Success response────┤                          │
   │                          │                          │
   │                          │◀───(3) Poll (GET)────────│
   │                          │                          │
   │                          │──(4) Return with A's ───▶│
   │                          │       changes             │
   │                          │                          │
   │                          │                     (5) Update UI
```

---

## Component Structure

### Core Components

#### 1. WeeklyCalendar Component

**Responsibilities:**
- Render time slot grid
- Handle drag-to-select interaction
- Display availability heatmap
- Show finalized slot highlight

**Key Features:**
```tsx
<WeeklyCalendar
  windowStart={Date}
  windowEnd={Date}
  granularity={30}
  currentParticipantId={string}
  allAvailability={AvailabilitySlot[]}
  onSlotsSelected={(slots) => void}
  isFinalized={boolean}
/>
```

**State Management:**
- Local: Selection in progress (drag state)
- Shared: Confirmed availability slots
- Derived: Heatmap data (computed from all participants)

#### 2. DashboardMetrics Component

**Responsibilities:**
- Calculate top overlaps
- Display ranked time slots
- Show participant conflicts
- Handle finalization action

**Data Processing:**
```tsx
// Group slots by time
const slotGroups = availabilitySlots.reduce((acc, slot) => {
  const key = slot.slotStart.toISOString();
  if (!acc[key]) acc[key] = [];
  acc[key].push(slot);
  return acc;
}, {});

// Rank by participant count
const ranked = Object.entries(slotGroups)
  .map(([time, slots]) => ({
    time,
    count: slots.length,
    participants: slots.map(s => s.participant.name)
  }))
  .sort((a, b) => b.count - a.count);
```

#### 3. ParticipantsList Component

**Responsibilities:**
- Display all participants
- Show online status
- Display avatars/initials
- Indicate host

**Presence Detection:**
```tsx
const isActive = (lastSeen: Date) => {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return lastSeen > fiveMinutesAgo;
};
```

### Shared Components (UI Library)

Located in `components/ui/`:
- `button.tsx` - Button variants
- `input.tsx` - Form inputs
- `card.tsx` - Content containers
- `badge.tsx` - Status indicators
- `avatar.tsx` - User avatars
- `dialog.tsx` - Modal dialogs
- `select.tsx` - Dropdowns
- `calendar.tsx` - Date picker

---

## Design Decisions

### 1. Polling vs WebSockets

**Decision:** Use polling (3-second interval)

**Rationale:**
- ✅ Simpler implementation
- ✅ No WebSocket infrastructure needed
- ✅ Works through corporate firewalls
- ✅ Automatic reconnection
- ✅ Serverless-compatible

**Trade-offs:**
- ❌ 3-second latency
- ❌ Higher server load
- ❌ More bandwidth usage

**Future:** Consider WebSockets for scale (>100 concurrent users per room)

### 2. JWT Sessions vs Database Sessions

**Decision:** JWT with NextAuth

**Rationale:**
- ✅ Stateless authentication
- ✅ Scalable (no session storage needed)
- ✅ Works with serverless
- ✅ Built-in CSRF protection

**Trade-offs:**
- ❌ Cannot invalidate immediately
- ❌ Larger cookie size

### 3. Guest Tokens (localStorage)

**Decision:** Store guest tokens in browser localStorage

**Rationale:**
- ✅ No backend storage needed
- ✅ Persists across page refreshes
- ✅ Simple implementation
- ✅ Privacy-friendly (no tracking)

**Trade-offs:**
- ❌ Lost when browser data cleared
- ❌ Device-specific (can't sync across devices)

**Alternative considered:** URL-based secret links (more persistent but less secure)

### 4. Room Code Generation

**Decision:** 6-digit numeric codes with uniqueness check

**Rationale:**
- ✅ Easy to share verbally
- ✅ Simple to type
- ✅ 1,000,000 possible combinations
- ✅ Rate limiting prevents brute force

**Collision handling:**
```typescript
let code = generateRoomCode();
let existingRoom = await prisma.room.findUnique({ where: { code } });
while (existingRoom) {
  code = generateRoomCode(); // Retry
  existingRoom = await prisma.room.findUnique({ where: { code } });
}
```

### 5. Granularity (30-minute slots)

**Decision:** Default to 30-minute slots

**Rationale:**
- ✅ Standard meeting duration
- ✅ Balances flexibility and simplicity
- ✅ Works for most use cases
- ✅ Reduces database rows

**Configurable:** Can be changed to 15 or 60 minutes per room

### 6. Room Expiry (5 days after window end)

**Decision:** Auto-expire rooms 5 days post-window

**Rationale:**
- ✅ Automatic cleanup
- ✅ Reasonable grace period
- ✅ Prevents indefinite data retention
- ✅ Encourages timely finalization

**Implementation:**
```typescript
export function calculateRoomExpiry(windowEnd: Date): Date {
  return addDays(new Date(windowEnd), 5);
}
```

Cron job (recommended):
```sql
DELETE FROM "Room" WHERE "expiresAt" < NOW() AND "isArchived" = false;
```

### 7. Max Window Duration (14 days)

**Decision:** Limit room windows to 14 days

**Rationale:**
- ✅ Prevents performance issues
- ✅ Encourages focused scheduling
- ✅ Manageable UI size
- ✅ Realistic for most meetings

**Validation:**
```typescript
export function validateRoomWindow(start: Date, end: Date): boolean {
  const daysDiff = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  return daysDiff > 0 && daysDiff <= 14;
}
```

---

## Performance Considerations

### Database Optimization

**Indexes:**
```prisma
model Room {
  code String @unique
  hostId String
  expiresAt DateTime
  
  @@index([code])
  @@index([hostId])
  @@index([expiresAt])
}

model AvailabilitySlot {
  roomId String
  participantId String
  slotStart DateTime
  
  @@index([roomId])
  @@index([participantId])
  @@unique([participantId, slotStart])
}
```

**Query Optimization:**
```tsx
// Bad: N+1 queries
const rooms = await prisma.room.findMany();
for (const room of rooms) {
  const participants = await prisma.participant.findMany({
    where: { roomId: room.id }
  });
}

// Good: Single query with includes
const rooms = await prisma.room.findMany({
  include: {
    participants: {
      include: {
        availabilitySlots: true
      }
    }
  }
});
```

### Frontend Optimization

**Code Splitting:**
- Automatic route-based splitting (Next.js)
- Dynamic imports for large components
- Lazy loading for modals/dialogs

**Memoization:**
```tsx
// Expensive calculation
const heatmapData = useMemo(() => {
  return calculateHeatmap(allAvailability);
}, [allAvailability]);

// Prevent unnecessary re-renders
const MemoizedCalendar = memo(WeeklyCalendar);
```

**Debouncing:**
```tsx
// Debounce availability saves
const debouncedSave = useMemo(
  () => debounce(saveAvailability, 500),
  []
);

useEffect(() => {
  debouncedSave(selectedSlots);
}, [selectedSlots]);
```

### Caching Strategy

**Server-Side:**
- No caching for room data (needs to be real-time)
- Cache user session data
- Cache static assets (images, CSS, JS)

**Client-Side:**
- React Query for API response caching (future)
- localStorage for guest tokens
- No cache for room polling

---

## Security Architecture

### Authentication Security

**Password Handling:**
- Hashed with bcrypt (10 rounds)
- Minimum 8 characters (enforced client + server)
- Never sent in responses
- Salted automatically by bcrypt

**Session Security:**
- JWT tokens in HTTP-only cookies
- CSRF token validation
- Secure flag in production (HTTPS only)
- SameSite=Lax to prevent CSRF

**Code Example:**
```typescript
import bcrypt from 'bcryptjs';

// Registration
const hashedPassword = await bcrypt.hash(password, 10);
await prisma.user.create({
  data: { email, password: hashedPassword }
});

// Login
const user = await prisma.user.findUnique({ where: { email } });
const isValid = await bcrypt.compare(password, user.password);
```

### Input Validation

**Server-Side Validation:**
```typescript
// Never trust client input
if (!title || title.length > 200) {
  return NextResponse.json({ error: 'Invalid title' }, { status: 400 });
}

// Validate dates
const start = new Date(windowStart);
if (isNaN(start.getTime())) {
  return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
}
```

**Prisma Protection:**
- Parameterized queries (SQL injection prevention)
- Type-safe operations
- Schema validation

### Rate Limiting

**Room Code Attempts:**
```typescript
const attempts = await prisma.roomCodeAttempt.findFirst({
  where: {
    ipAddress,
    windowStart: { gte: oneHourAgo }
  }
});

if (attempts && attempts.attempts >= 10) {
  return NextResponse.json(
    { error: 'Too many attempts' },
    { status: 429 }
  );
}
```

**Future Enhancements:**
- Redis-based rate limiting
- Per-user rate limits
- Exponential backoff

### Authorization

**Room Access:**
- Hosts: Full control (finalize, delete)
- Participants: Can only edit own availability
- Guests: Identified by token + name match

**Verification:**
```typescript
const session = await getServerSession(authOptions);
const room = await prisma.room.findUnique({ where: { code } });

if (room.hostId !== session.user.id) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}
```

### Data Privacy

**Guest Data:**
- No email collection for guests
- Tokens are random and non-reversible
- Data deleted on room expiry

**User Data:**
- Passwords hashed (never plaintext)
- Email only used for authentication
- GDPR-compliant data retention (future)

---

## Scalability Considerations

### Current Limitations

**Polling Overhead:**
- 3-second polling = 20 requests/min per user
- 50 concurrent users = 1,000 requests/min
- Recommendation: Switch to WebSockets beyond 100 users

**Database Connections:**
- Prisma connection pooling
- Default pool size: 10 connections
- Serverless: Use connection pooling service (e.g., PgBouncer)

**Horizontal Scaling:**
- Next.js API routes are stateless (scalable)
- Database is single point of failure
  - Solution: Read replicas for GET requests
  - Solution: Database clustering

### Optimization Roadmap

**Short-term:**
1. Add Redis for caching and rate limiting
2. Implement database read replicas
3. Add CDN for static assets

**Long-term:**
1. Migrate to WebSockets for real-time
2. Implement event sourcing for availability
3. Add microservices for heavy computations
4. Implement queue for async operations

---

## Monitoring & Observability

### Recommended Tools

**Application Monitoring:**
- Vercel Analytics (built-in)
- Sentry for error tracking
- LogRocket for session replay

**Database Monitoring:**
- Prisma Accelerate
- PostgreSQL pg_stat_statements
- DataDog or New Relic

**Metrics to Track:**
- API response times
- Database query duration
- Error rates (4xx, 5xx)
- Room creation rate
- Active users per room
- Polling request volume

---

## Testing Strategy

### Unit Tests
```tsx
// Example: room-utils.test.ts
import { validateRoomWindow, generateRoomCode } from '@/lib/room-utils';

describe('validateRoomWindow', () => {
  it('should accept valid 7-day window', () => {
    const start = new Date('2025-01-01');
    const end = new Date('2025-01-08');
    expect(validateRoomWindow(start, end)).toBe(true);
  });
  
  it('should reject 15-day window', () => {
    const start = new Date('2025-01-01');
    const end = new Date('2025-01-16');
    expect(validateRoomWindow(start, end)).toBe(false);
  });
});
```

### Integration Tests
```tsx
// Example: api test
import { POST } from '@/app/api/rooms/route';

describe('POST /api/rooms', () => {
  it('should create room with valid data', async () => {
    const request = new NextRequest('http://localhost:3000/api/rooms', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Test Room',
        hostTimeZone: 'America/New_York',
        windowStart: '2025-01-01T00:00:00Z',
        windowEnd: '2025-01-08T00:00:00Z'
      })
    });
    
    const response = await POST(request);
    expect(response.status).toBe(201);
  });
});
```

### E2E Tests
- Playwright or Cypress
- Test complete user flows
- Run in CI/CD pipeline

---

For implementation details, see [DEVELOPMENT.md](./DEVELOPMENT.md). For deployment, see [DEPLOYMENT.md](./DEPLOYMENT.md).
