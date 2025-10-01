
# Development Guide 👨‍💻

Complete guide for developers contributing to GroupScheduler.

## Table of Contents
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Standards](#code-standards)
- [Component Development](#component-development)
- [API Development](#api-development)
- [Database Changes](#database-changes)
- [Testing](#testing)
- [Debugging](#debugging)
- [Git Workflow](#git-workflow)

---

## Getting Started

### Prerequisites

Ensure you have the following installed:
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **Yarn** 1.22+ (Install: `npm install -g yarn`)
- **Git** ([Download](https://git-scm.com/))

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/group-scheduler.git
   cd group-scheduler/app
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Set up environment variables**
   
   Create `.env` file in the `app/` directory:
   ```env
   # Database
   DATABASE_URL="postgresql://postgres:password@localhost:5432/group_scheduler_dev"
   
   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="development-secret-key-change-in-production"
   ```

   **Generate NEXTAUTH_SECRET:**
   ```bash
   openssl rand -base64 32
   ```

4. **Set up the database**
   ```bash
   # Create database
   createdb group_scheduler_dev
   
   # Run migrations
   yarn prisma migrate dev
   
   # Generate Prisma client
   yarn prisma generate
   
   # (Optional) Seed with test data
   yarn prisma db seed
   ```

5. **Start the development server**
   ```bash
   yarn dev
   ```

6. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## Development Workflow

### Daily Workflow

1. **Pull latest changes**
   ```bash
   git pull origin main
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Start dev server**
   ```bash
   yarn dev
   ```

4. **Make changes** and test locally

5. **Run linting**
   ```bash
   yarn lint
   ```

6. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: your feature description"
   ```

7. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Hot Reload

Next.js automatically reloads on file changes:
- **Client Components**: Instant hot reload
- **Server Components**: Requires page refresh
- **API Routes**: Requires page refresh
- **Config Files**: Requires server restart

To restart the dev server:
```bash
# Kill server: Ctrl+C
yarn dev
```

---

## Code Standards

### TypeScript

**Always use TypeScript** for type safety.

**Good:**
```typescript
interface RoomData {
  code: string;
  title: string;
  windowStart: Date;
}

function createRoom(data: RoomData): Promise<Room> {
  // Implementation
}
```

**Bad:**
```typescript
function createRoom(data: any) {
  // No type safety
}
```

### Naming Conventions

**Files:**
- Components: `PascalCase.tsx` (e.g., `WeeklyCalendar.tsx`)
- Utilities: `kebab-case.ts` (e.g., `room-utils.ts`)
- API routes: `route.ts` (Next.js convention)
- Pages: `page.tsx` (Next.js convention)

**Variables:**
```typescript
const roomCode = '123456';        // camelCase for variables
const MAX_PARTICIPANTS = 100;     // UPPER_CASE for constants
```

**Functions:**
```typescript
function calculateOverlap() {}    // camelCase for functions
```

**Components:**
```typescript
function WeeklyCalendar() {}      // PascalCase for components
```

**Interfaces/Types:**
```typescript
interface Room {}                 // PascalCase for types
type RoomStatus = 'active' | 'finalized';
```

### Code Formatting

**Prettier Configuration** (`.prettierrc`):
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

**Format code:**
```bash
yarn prettier --write .
```

### ESLint Rules

Key rules from `.eslintrc.json`:
- No unused variables
- Prefer const over let
- No explicit any (use unknown instead)
- React Hooks rules enforced

**Run linter:**
```bash
yarn lint

# Auto-fix
yarn lint --fix
```

---

## Component Development

### Component Structure

**File Organization:**
```
components/
├── ui/                  # Reusable UI components (shadcn/ui)
│   ├── button.tsx
│   ├── input.tsx
│   └── card.tsx
├── weekly-calendar.tsx  # Feature components
└── dashboard-metrics.tsx
```

### Creating a New Component

**Template:**
```tsx
// components/MyComponent.tsx
'use client'; // Only if using state/effects

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export default function MyComponent({ title, onAction }: MyComponentProps) {
  const [count, setCount] = useState(0);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <p>Count: {count}</p>
      <Button onClick={() => setCount(count + 1)}>
        Increment
      </Button>
      {onAction && (
        <Button onClick={onAction}>
          Action
        </Button>
      )}
    </div>
  );
}
```

### Server vs Client Components

**Server Component** (default):
```tsx
// No 'use client' directive
// Can use async/await
// Direct database access
// No state/effects

export default async function ServerComponent() {
  const data = await prisma.room.findMany();
  return <div>{data.length} rooms</div>;
}
```

**Client Component:**
```tsx
'use client';

import { useState, useEffect } from 'react';

export default function ClientComponent() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    // Client-side effects
  }, []);
  
  return <div>{data.length} rooms</div>;
}
```

**Hybrid Pattern:**
```tsx
// page.tsx (Server Component)
export default async function Page() {
  const initialData = await fetchData();
  return <ClientWrapper initialData={initialData} />;
}

// ClientWrapper.tsx (Client Component)
'use client';
export default function ClientWrapper({ initialData }) {
  const [data, setData] = useState(initialData);
  // Client-side logic
}
```

### Styling with Tailwind

**Responsive Design:**
```tsx
<div className="p-4 md:p-8 lg:p-12">
  <h1 className="text-2xl md:text-4xl lg:text-6xl">
    Responsive Text
  </h1>
</div>
```

**Conditional Classes:**
```tsx
import { cn } from '@/lib/utils';

<div className={cn(
  'p-4 rounded',
  isActive && 'bg-blue-500',
  isError && 'border-red-500'
)}>
  Content
</div>
```

**Custom Styles:**
```tsx
// globals.css
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600;
  }
}

// Component
<button className="btn-primary">Click Me</button>
```

---

## API Development

### Creating an API Route

**File Structure:**
```
app/api/
├── rooms/
│   ├── route.ts          # GET/POST /api/rooms
│   ├── [code]/
│   │   ├── route.ts      # GET/DELETE /api/rooms/[code]
│   │   └── details/
│   │       └── route.ts  # GET /api/rooms/[code]/details
```

**Template:**
```tsx
// app/api/rooms/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic'; // Disable caching

export async function GET(request: NextRequest) {
  try {
    // 1. Authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse query params
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    // 3. Database query
    const rooms = await prisma.room.findMany({
      where: { hostId: (session.user as any).id },
      take: limit,
      orderBy: { createdAt: 'desc' }
    });

    // 4. Response
    return NextResponse.json(rooms);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse body
    const body = await request.json();
    const { title, hostTimeZone, windowStart, windowEnd } = body;

    // Validation
    if (!title || !hostTimeZone || !windowStart || !windowEnd) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create room
    const room = await prisma.room.create({
      data: {
        code: generateRoomCode(),
        title,
        hostTimeZone,
        windowStart: new Date(windowStart),
        windowEnd: new Date(windowEnd),
        hostId: (session.user as any).id,
        // ... other fields
      }
    });

    return NextResponse.json(room, { status: 201 });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Dynamic Routes

**File:** `app/api/rooms/[code]/route.ts`

```tsx
export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  const { code } = params;
  
  const room = await prisma.room.findUnique({
    where: { code }
  });
  
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }
  
  return NextResponse.json(room);
}
```

### Error Handling

**Consistent Error Responses:**
```typescript
// lib/api-errors.ts
export class ApiError extends Error {
  constructor(
    public message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }
  
  console.error('Unexpected error:', error);
  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  );
}

// Usage in API route
try {
  if (!title) {
    throw new ApiError('Title is required', 400, 'MISSING_TITLE');
  }
  // ...
} catch (error) {
  return handleApiError(error);
}
```

---

## Database Changes

### Creating a Migration

1. **Modify schema**
   ```prisma
   // prisma/schema.prisma
   model Room {
     // ... existing fields
     maxParticipants Int @default(50) // New field
   }
   ```

2. **Create migration**
   ```bash
   yarn prisma migrate dev --name add_max_participants
   ```

3. **Review SQL**
   Check `prisma/migrations/[timestamp]_add_max_participants/migration.sql`

4. **Generate client**
   ```bash
   yarn prisma generate
   ```

### Seeding Data

**Create seed script:**
```typescript
// scripts/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: hashedPassword,
      firstName: 'Test User'
    }
  });

  // Create test room
  const room = await prisma.room.create({
    data: {
      code: '123456',
      title: 'Test Room',
      hostTimeZone: 'America/New_York',
      windowStart: new Date('2025-01-15T14:00:00Z'),
      windowEnd: new Date('2025-01-20T22:00:00Z'),
      expiresAt: new Date('2025-01-25T22:00:00Z'),
      hostId: user.id
    }
  });

  console.log('Seeded:', { user, room });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

**Run seed:**
```bash
yarn prisma db seed
```

### Resetting Database

**Development only:**
```bash
# Drops all data and re-runs migrations
yarn prisma migrate reset

# Confirm: yes
```

---

## Testing

### Unit Tests (Recommended Setup)

**Install Jest:**
```bash
yarn add -D jest @testing-library/react @testing-library/jest-dom
```

**Create test:**
```typescript
// lib/__tests__/room-utils.test.ts
import { validateRoomWindow, generateRoomCode } from '../room-utils';

describe('room-utils', () => {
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

  describe('generateRoomCode', () => {
    it('should generate 6-digit code', () => {
      const code = generateRoomCode();
      expect(code).toMatch(/^\d{6}$/);
    });
  });
});
```

**Run tests:**
```bash
yarn jest
```

### Integration Tests (API)

**Example:**
```typescript
// app/api/__tests__/rooms.test.ts
import { POST } from '../rooms/route';
import { NextRequest } from 'next/server';

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}));

describe('POST /api/rooms', () => {
  it('should create a room with valid data', async () => {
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
    
    const data = await response.json();
    expect(data.title).toBe('Test Room');
    expect(data.code).toMatch(/^\d{6}$/);
  });
});
```

### Manual Testing

**Useful test scenarios:**

1. **Room Creation**
   - Valid inputs
   - Missing fields
   - Invalid date ranges
   - Duplicate codes (rare)

2. **Joining Room**
   - Valid code
   - Invalid code
   - Expired room
   - Rate limiting (10 attempts)

3. **Availability Selection**
   - Single slot
   - Multiple slots
   - Drag selection
   - Clearing availability

4. **Real-Time Updates**
   - Open room in two browsers
   - Change availability in one
   - Verify update in other (within 3 seconds)

5. **Finalization**
   - Finalize as host
   - Verify room becomes read-only
   - Non-host cannot finalize

---

## Debugging

### Server-Side Debugging

**Console Logging:**
```typescript
// API route or Server Component
console.log('Room data:', room);
console.error('Error occurred:', error);
```

**Check terminal output** where `yarn dev` is running.

**Prisma Query Logging:**
```typescript
// lib/db.ts
export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error']
});
```

### Client-Side Debugging

**Browser DevTools:**
- **Console:** `console.log()` statements
- **Network Tab:** Inspect API requests/responses
- **React DevTools:** Component tree and props

**React DevTools Extension:**
- [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

### Database Debugging

**Prisma Studio:**
```bash
yarn prisma studio
```
Opens GUI at [http://localhost:5555](http://localhost:5555)

**Direct SQL Queries:**
```bash
psql -h localhost -U postgres group_scheduler_dev

# List tables
\dt

# Query rooms
SELECT * FROM "Room" LIMIT 5;

# Exit
\q
```

### Common Issues

**Issue: "Cannot find module '@prisma/client'"**
```bash
yarn prisma generate
```

**Issue: "Database connection failed"**
- Check `DATABASE_URL` in `.env`
- Ensure PostgreSQL is running: `pg_ctl status`
- Test connection: `psql $DATABASE_URL`

**Issue: "Module not found" errors**
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && yarn install`

**Issue: "Hydration error"**
- Ensure server/client HTML matches
- Avoid using `Date.now()` or `Math.random()` in JSX
- Use `useEffect` for client-only logic

---

## Git Workflow

### Branch Naming

```
feature/description       # New features
bugfix/description        # Bug fixes
hotfix/description        # Urgent production fixes
refactor/description      # Code refactoring
docs/description          # Documentation updates
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add weekly calendar drag selection
fix: resolve room code validation bug
docs: update API documentation
refactor: simplify availability calculation
test: add unit tests for room utils
chore: update dependencies
```

**Structure:**
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Example:**
```
feat(calendar): add drag-to-select functionality

Implement mouse drag selection for time slots in weekly calendar.
Includes visual feedback during drag operation.

Closes #123
```

### Pull Request Process

1. **Create feature branch**
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make changes and commit**
   ```bash
   git add .
   git commit -m "feat: my feature description"
   ```

3. **Push to remote**
   ```bash
   git push origin feature/my-feature
   ```

4. **Create PR on GitHub**
   - Provide clear description
   - Link related issues
   - Add screenshots if UI changes

5. **Code Review**
   - Address reviewer comments
   - Make requested changes
   - Push updates to same branch

6. **Merge**
   - Squash commits if multiple small commits
   - Delete branch after merge

### Pre-commit Checks

**Recommended: Husky + lint-staged**

```bash
yarn add -D husky lint-staged

# Setup
npx husky install
npx husky add .husky/pre-commit "npx lint-staged"
```

**`.lintstagedrc.json`:**
```json
{
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{json,md}": ["prettier --write"]
}
```

---

## Performance Tips

### Avoid Unnecessary Re-renders

```tsx
// Bad: Creates new function on every render
<Button onClick={() => handleClick(id)}>Click</Button>

// Good: Use useCallback
const memoizedHandler = useCallback(() => handleClick(id), [id]);
<Button onClick={memoizedHandler}>Click</Button>
```

### Memoize Expensive Calculations

```tsx
const expensiveResult = useMemo(() => {
  return calculateHeatmap(allSlots);
}, [allSlots]);
```

### Lazy Load Components

```tsx
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Spinner />,
  ssr: false // Client-only
});
```

### Optimize Images

```tsx
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority // For above-the-fold images
/>
```

---

## Resources

**Documentation:**
- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev/)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth Docs](https://next-auth.js.org/)
- [Tailwind Docs](https://tailwindcss.com/docs)

**Tools:**
- [VS Code](https://code.visualstudio.com/)
- [Prisma Studio](https://www.prisma.io/studio)
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Postman](https://www.postman.com/) (API testing)

**Learning:**
- [Next.js Learn](https://nextjs.org/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [React Patterns](https://reactpatterns.com/)

---

For deployment, see [DEPLOYMENT.md](./DEPLOYMENT.md). For architecture details, see [ARCHITECTURE.md](./ARCHITECTURE.md).
