
# Deployment Guide 🚀

Complete guide for deploying GroupScheduler to production.

## Table of Contents
- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Deployment Options](#deployment-options)
- [Vercel Deployment](#vercel-deployment-recommended)
- [Docker Deployment](#docker-deployment)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Post-Deployment](#post-deployment)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All TypeScript errors resolved (`yarn tsc --noEmit`)
- [ ] ESLint passes (`yarn lint`)
- [ ] No console.log statements in production code
- [ ] Environment variables configured correctly
- [ ] Database migrations tested

### Security
- [ ] `NEXTAUTH_SECRET` generated with strong random value
- [ ] Database credentials secured (not in git)
- [ ] Rate limiting configured
- [ ] CORS settings appropriate
- [ ] Input validation on all API routes

### Performance
- [ ] Images optimized
- [ ] Bundle size analyzed (`yarn build`)
- [ ] Database indexes created
- [ ] Caching strategy implemented

### Testing
- [ ] Manual testing completed
- [ ] All user flows tested
- [ ] Mobile responsiveness verified
- [ ] Cross-browser compatibility checked

---

## Deployment Options

### Comparison

| Platform | Difficulty | Cost | Best For |
|----------|-----------|------|----------|
| **Vercel** | Easy | Free tier available | Quick deployment, serverless |
| **Docker** | Medium | Varies by host | Full control, self-hosted |
| **AWS/GCP** | Hard | Pay-as-you-go | Enterprise, scalability |
| **Railway** | Easy | Free tier limited | Simple full-stack apps |

**Recommendation:** Start with Vercel for simplicity, migrate to Docker/AWS if needed.

---

## Vercel Deployment (Recommended)

Vercel is the simplest option for deploying Next.js apps.

### Step 1: Prepare Repository

```bash
# Ensure .gitignore includes:
.env
.env.local
node_modules
.next
dist
.vercel
```

```bash
# Commit and push to GitHub/GitLab/Bitbucket
git add .
git commit -m "feat: prepare for deployment"
git push origin main
```

### Step 2: Create Vercel Project

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub/GitLab/Bitbucket
3. Click **"New Project"**
4. Import your repository
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `app/` (if needed)
   - **Build Command**: `yarn build`
   - **Output Directory**: `.next`

### Step 3: Configure Environment Variables

In Vercel project settings, add:

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# NextAuth
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-generated-secret-key
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for build to complete (~2-3 minutes)
3. Visit your deployment URL

### Step 5: Connect Production Database

**Option A: Vercel Postgres (Recommended)**
1. In Vercel project → **Storage** → **Create Database**
2. Select **Postgres**
3. Vercel auto-populates `DATABASE_URL`

**Option B: External Database**
Use a managed PostgreSQL service:
- [Supabase](https://supabase.com/) (free tier)
- [Neon](https://neon.tech/) (free tier)
- [Railway](https://railway.app/) (free tier limited)
- [AWS RDS](https://aws.amazon.com/rds/)

### Step 6: Run Migrations

```bash
# Set DATABASE_URL environment variable
export DATABASE_URL="your-production-database-url"

# Run migrations
yarn prisma migrate deploy

# Generate client
yarn prisma generate
```

**Alternative: Use Vercel CLI**
```bash
npm i -g vercel
vercel env pull .env.production
yarn prisma migrate deploy
```

### Step 7: Verify Deployment

1. Visit your app URL
2. Test signup/login
3. Create a room
4. Join room as guest
5. Test availability selection
6. Verify real-time updates

---

## Docker Deployment

For self-hosted or custom infrastructure.

### Dockerfile

Create `Dockerfile` in `app/` directory:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy source
COPY . .

# Generate Prisma client
RUN yarn prisma generate

# Build Next.js
RUN yarn build

# Production stage
FROM node:18-alpine AS runner

WORKDIR /app

ENV NODE_ENV production

# Copy built files
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# Expose port
EXPOSE 3000

# Start server
CMD ["yarn", "start"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build:
      context: ./app
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/group_scheduler
      - NEXTAUTH_URL=http://localhost:3000
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    depends_on:
      - db

  db:
    image: postgres:14-alpine
    environment:
      - POSTGRES_DB=group_scheduler
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Build and Run

```bash
# Build image
docker-compose build

# Run migrations
docker-compose run app yarn prisma migrate deploy

# Start services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Production Considerations

**Use environment-specific compose file:**
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    build: ./app
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    restart: unless-stopped

  db:
    image: postgres:14-alpine
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
```

**Run:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## Environment Variables

### Required Variables

```env
# Database Connection
DATABASE_URL="postgresql://user:password@host:5432/database"

# NextAuth Configuration
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secret-key-min-32-chars"
```

### Optional Variables

```env
# Node Environment
NODE_ENV="production"

# Logging
LOG_LEVEL="error"  # Options: error, warn, info, debug

# Rate Limiting (future)
RATE_LIMIT_ENABLED="true"
RATE_LIMIT_MAX_REQUESTS="10"
RATE_LIMIT_WINDOW_MS="3600000"  # 1 hour

# Email (future for notifications)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""
```

### Generating Secrets

**NEXTAUTH_SECRET:**
```bash
# Unix/Linux/Mac
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Or online
# https://generate-secret.vercel.app/32
```

### Managing Secrets

**Development:**
- Store in `.env` (never commit!)
- Use `.env.example` for reference

**Production:**
- Use platform's secret management:
  - Vercel: Environment Variables in dashboard
  - Docker: `.env` file or docker-compose secrets
  - AWS: Systems Manager Parameter Store
  - Kubernetes: Secrets

---

## Database Setup

### Managed Database Services

#### Supabase (Recommended for Free Tier)

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Get connection string:
   - Go to **Settings** → **Database**
   - Copy **Connection string** (URI format)
   - Example: `postgresql://postgres:password@db.supabase.co:5432/postgres`

#### Neon

1. Create account at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string from dashboard

#### Railway

1. Create account at [railway.app](https://railway.app)
2. Create new project → Add PostgreSQL
3. Copy `DATABASE_URL` from variables tab

### Running Migrations

**From local machine:**
```bash
# Set production database URL
export DATABASE_URL="your-production-url"

# Run migrations
yarn prisma migrate deploy

# Verify
yarn prisma studio
```

**From CI/CD:**
```yaml
# .github/workflows/deploy.yml
- name: Run migrations
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
  run: yarn prisma migrate deploy
```

### Database Backups

**Manual Backup:**
```bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

**Automated Backups:**
- Supabase: Automatic daily backups (paid plans)
- Neon: Automatic point-in-time recovery
- Railway: Manual backups via CLI
- AWS RDS: Automated backups (configurable)

**Restore:**
```bash
psql $DATABASE_URL < backup_20250101.sql
```

---

## Post-Deployment

### 1. Verify Application

**Checklist:**
- [ ] Homepage loads
- [ ] User can sign up
- [ ] User can log in
- [ ] User can create room
- [ ] Guest can join room
- [ ] Availability selection works
- [ ] Real-time updates function
- [ ] Finalization works
- [ ] Mobile responsive

### 2. Performance Optimization

**Enable Compression:**
Add to `next.config.js`:
```javascript
module.exports = {
  compress: true,
  // ... other config
};
```

**Optimize Images:**
Configure Next.js Image domains:
```javascript
module.exports = {
  images: {
    domains: ['your-cdn-domain.com'],
    formats: ['image/avif', 'image/webp'],
  },
};
```

**Database Connection Pooling:**
For serverless (Vercel), use connection pooler:
```env
# Use connection pooler URL
DATABASE_URL="postgresql://user:pass@pooler.supabase.com:6543/postgres?pgbouncer=true"
```

### 3. Security Hardening

**HTTPS Only:**
```javascript
// middleware.ts
export function middleware(request: NextRequest) {
  if (
    process.env.NODE_ENV === 'production' &&
    request.headers.get('x-forwarded-proto') !== 'https'
  ) {
    return NextResponse.redirect(
      `https://${request.headers.get('host')}${request.nextUrl.pathname}`,
      301
    );
  }
}
```

**Security Headers:**
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};
```

### 4. Set Up Monitoring

**Vercel Analytics:**
- Enabled automatically on Vercel
- View in project dashboard

**Error Tracking (Sentry):**
```bash
yarn add @sentry/nextjs

npx @sentry/wizard@latest -i nextjs
```

**Uptime Monitoring:**
Use services like:
- [UptimeRobot](https://uptimerobot.com/) (free)
- [Pingdom](https://www.pingdom.com/)
- [StatusCake](https://www.statuscake.com/)

---

## Monitoring

### Application Logs

**Vercel:**
- Go to project → **Logs** tab
- Filter by function, status, or search

**Docker:**
```bash
# View logs
docker-compose logs -f app

# Last 100 lines
docker-compose logs --tail=100 app
```

### Database Monitoring

**Query Performance:**
```sql
-- Enable pg_stat_statements
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- View slow queries
SELECT
  query,
  calls,
  total_exec_time / 1000 AS total_exec_time_sec,
  mean_exec_time / 1000 AS mean_exec_time_sec
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

**Connection Count:**
```sql
SELECT count(*) FROM pg_stat_activity;
```

### Metrics to Track

**Application:**
- Request rate (req/s)
- Response time (avg, p95, p99)
- Error rate (4xx, 5xx)
- Active rooms count
- Active users per room

**Database:**
- Query duration
- Connection pool usage
- Database size
- Table sizes
- Index usage

**Infrastructure:**
- CPU usage
- Memory usage
- Disk usage
- Network I/O

---

## Troubleshooting

### Common Issues

#### "Cannot connect to database"

**Check:**
1. `DATABASE_URL` is correct
2. Database server is running
3. Firewall allows connections
4. IP whitelist includes your server (if applicable)

**Test connection:**
```bash
psql $DATABASE_URL -c "SELECT 1"
```

#### "NextAuth configuration error"

**Check:**
1. `NEXTAUTH_URL` matches your domain
2. `NEXTAUTH_SECRET` is set and ≥32 characters
3. Using HTTPS in production

#### "Build fails on Vercel"

**Common causes:**
1. TypeScript errors → Fix locally first
2. Missing dependencies → Check `package.json`
3. Out of memory → Increase function memory in Vercel settings

**Debug:**
```bash
# Run build locally
yarn build

# Check for errors
yarn tsc --noEmit
```

#### "Database migrations fail"

**Check:**
1. `DATABASE_URL` points to correct database
2. Database user has sufficient permissions
3. No conflicting migrations

**Reset (development only):**
```bash
yarn prisma migrate reset
yarn prisma migrate deploy
```

#### "Real-time updates not working"

**Check:**
1. Polling interval is set (3 seconds default)
2. API route returns updated data
3. No CORS issues in browser console
4. Network tab shows requests every 3 seconds

---

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'yarn'
          cache-dependency-path: 'app/yarn.lock'
      
      - name: Install dependencies
        working-directory: ./app
        run: yarn install --frozen-lockfile
      
      - name: Run TypeScript check
        working-directory: ./app
        run: yarn tsc --noEmit
      
      - name: Run linting
        working-directory: ./app
        run: yarn lint
      
      - name: Build
        working-directory: ./app
        run: yarn build
      
      - name: Run database migrations
        working-directory: ./app
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: yarn prisma migrate deploy
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          working-directory: ./app
```

---

## Rollback Strategy

### Vercel
1. Go to **Deployments** tab
2. Find previous working deployment
3. Click **"⋯"** → **"Promote to Production"**

### Docker
```bash
# Tag images
docker tag myapp:latest myapp:v1.0.0

# Rollback
docker-compose down
docker-compose up -d myapp:v1.0.0
```

### Database
```bash
# Rollback migration
yarn prisma migrate resolve --rolled-back <migration-name>
```

---

## Maintenance

### Regular Tasks

**Daily:**
- Monitor error rates
- Check application logs
- Verify uptime

**Weekly:**
- Review performance metrics
- Check database size
- Update dependencies (security patches)

**Monthly:**
- Database backups verification
- Security audit
- Performance optimization

### Update Dependencies

```bash
# Check for updates
yarn outdated

# Update non-breaking
yarn upgrade --latest

# Update major versions carefully
yarn upgrade <package>@latest

# Test thoroughly after updates
```

---

For development setup, see [DEVELOPMENT.md](./DEVELOPMENT.md). For architecture details, see [ARCHITECTURE.md](./ARCHITECTURE.md).
