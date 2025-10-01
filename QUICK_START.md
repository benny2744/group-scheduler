
# GroupScheduler Quick Start 🚀

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Yarn

## Installation

```bash
# Navigate to app directory
cd /home/ubuntu/group_scheduler/app

# Install dependencies
yarn install

# Setup environment
cp ../.env.example .env

# Edit .env with your database credentials
nano .env
```

## Database Setup

```bash
# Generate Prisma client
yarn prisma generate

# Run migrations
yarn prisma db push
```

## Run Development Server

```bash
yarn dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Test the Application

### As Host:
1. Sign up at `/signup`
2. Create a room at `/dashboard`
3. Share the 6-digit code

### As Participant:
1. Join at `/join` with the code
2. Enter your name
3. Select availability

## Common Commands

```bash
# Development
yarn dev              # Start dev server
yarn build            # Build for production
yarn start            # Start production server
yarn lint             # Run linter

# Database
yarn prisma studio    # Open database GUI
yarn prisma generate  # Generate Prisma client
yarn prisma db push   # Push schema changes

# Prisma migrations
yarn prisma migrate dev     # Create migration
yarn prisma migrate deploy  # Apply migrations
yarn prisma migrate reset   # Reset database (dev only)
```

## Project Structure

```
group_scheduler/
├── app/                  # Next.js application
│   ├── app/             # Routes and pages
│   ├── components/      # React components
│   ├── lib/             # Utility functions
│   ├── prisma/          # Database schema
│   └── public/          # Static assets
├── docs/                # Documentation
└── README.md            # Project overview
```

## Documentation

- **[README.md](./README.md)** - Project overview and features
- **[USER_GUIDE.md](./docs/USER_GUIDE.md)** - End-user instructions
- **[API.md](./docs/API.md)** - Complete API reference
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - System design and technical decisions
- **[DATABASE.md](./docs/DATABASE.md)** - Database schema and queries
- **[DEVELOPMENT.md](./docs/DEVELOPMENT.md)** - Development setup and workflow
- **[DEPLOYMENT.md](./docs/DEPLOYMENT.md)** - Production deployment guide

## Need Help?

- Check the [documentation](./docs/)
- Open an issue on GitHub
- Contact: support@groupscheduler.com

## Next Steps

1. Read the [User Guide](./docs/USER_GUIDE.md) to understand all features
2. Review the [Architecture](./docs/ARCHITECTURE.md) to understand the system
3. Follow the [Development Guide](./docs/DEVELOPMENT.md) to contribute
4. Deploy using the [Deployment Guide](./docs/DEPLOYMENT.md)

---

Happy scheduling! 📅
