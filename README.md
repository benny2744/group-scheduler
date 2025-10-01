
# GroupScheduler 📅

A modern, real-time group scheduling web application that makes coordinating availability across teams effortless. Built with Next.js 14, TypeScript, PostgreSQL, and Prisma.

## 🌟 Features

### Core Functionality
- **🔐 Host Authentication**: Secure email/password registration and login for room creators
- **🎯 6-Digit Room Codes**: Simple, shareable codes for instant room access
- **👥 Guest Participation**: No registration required for participants
- **⏰ Interactive Calendar**: Drag-to-select availability on a visual weekly grid
- **📊 Real-Time Dashboard**: Live updates showing overlaps, conflicts, and best meeting times
- **🌍 Time Zone Support**: Automatic conversion with toggle between local and host time zones
- **📱 Mobile Responsive**: Touch-friendly interface optimized for all devices
- **♿ Accessibility**: WCAG-compliant with keyboard navigation and screen reader support

### Advanced Features
- **Real-Time Polling**: Automatic updates every 3 seconds for live collaboration
- **Smart Overlap Detection**: AI-powered ranking of optimal time slots
- **Conflict Management**: Clear visualization of participant availability gaps
- **Room Finalization**: Lock in selected times with automatic notifications
- **Guest Persistence**: Browser token + nickname matching for returning guests
- **Rate Limiting**: Protection against room code guessing (10 attempts/hour)
- **Auto-Expiry**: Rooms automatically archive 5 days after window end

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Lucide React** for icons
- **date-fns** for date manipulation
- **Sonner** for toast notifications

### Backend
- **Next.js API Routes** (RESTful API)
- **NextAuth.js** for authentication
- **PostgreSQL** database
- **Prisma ORM** for database access
- **bcryptjs** for password hashing

### Development Tools
- **TypeScript** for type safety
- **ESLint** for code quality
- **Prettier** for code formatting

## 📁 Project Structure

```
group_scheduler/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # NextAuth authentication
│   │   ├── rooms/             # Room management endpoints
│   │   └── signup/            # User registration
│   ├── dashboard/             # Host dashboard
│   ├── join/                  # Join room flow
│   ├── login/                 # Login page
│   ├── room/                  # Room pages
│   │   ├── create/           # Room creation
│   │   └── [code]/           # Room detail view
│   ├── signup/                # User registration
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Landing page
├── components/                 # Reusable components
│   ├── ui/                    # shadcn/ui components
│   ├── providers.tsx          # Context providers
│   └── theme-provider.tsx     # Theme management
├── lib/                       # Utility functions
│   ├── auth.ts               # NextAuth configuration
│   ├── db.ts                 # Prisma client
│   ├── guest-token.ts        # Guest token management
│   ├── room-utils.ts         # Room utility functions
│   ├── types.ts              # TypeScript types
│   └── utils.ts              # General utilities
├── prisma/                    # Database schema
│   └── schema.prisma         # Prisma schema definition
├── public/                    # Static assets
├── scripts/                   # Utility scripts
│   └── seed.ts               # Database seeding
├── .env                      # Environment variables
├── next.config.js            # Next.js configuration
├── package.json              # Dependencies
├── tailwind.config.ts        # Tailwind configuration
└── tsconfig.json             # TypeScript configuration
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd /home/ubuntu/group_scheduler/app
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `app/` directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/group_scheduler"
   
   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32
   ```

4. **Initialize the database**
   ```bash
   yarn prisma generate
   yarn prisma db push
   ```

5. **Run the development server**
   ```bash
   yarn dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📚 Documentation

Comprehensive documentation is available in the `/docs` folder:

- **[User Guide](./docs/USER_GUIDE.md)** - End-user instructions for hosts and participants
- **[API Documentation](./docs/API.md)** - Complete API reference
- **[Architecture Guide](./docs/ARCHITECTURE.md)** - System design and technical decisions
- **[Database Schema](./docs/DATABASE.md)** - Database structure and relationships
- **[Development Guide](./docs/DEVELOPMENT.md)** - Contributing and development setup
- **[Deployment Guide](./docs/DEPLOYMENT.md)** - Production deployment instructions

## 🎯 Quick Start Guide

### For Hosts

1. **Sign Up**: Create an account at `/signup`
2. **Create Room**: Click "Create Room" and set:
   - Room title
   - Optional description
   - Your time zone
   - Availability window (max 14 days)
3. **Share Code**: Share the 6-digit code with participants
4. **Monitor Dashboard**: Watch real-time availability updates
5. **Finalize Time**: Select and lock the best time slot

### For Participants

1. **Join Room**: Enter the 6-digit code at `/join`
2. **Provide Name**: Enter your name (no registration needed)
3. **Select Availability**: Drag-to-select available time blocks
4. **Wait for Finalization**: Receive in-app notification when host finalizes

## 🔧 Configuration

### Time Slots
Default granularity is 30 minutes. To change:
```typescript
// In prisma/schema.prisma
granularityMinutes Int @default(30) // Change to 15, 30, or 60
```

### Room Expiry
Rooms expire 5 days after the window end date. To modify:
```typescript
// In lib/room-utils.ts
export function calculateRoomExpiry(windowEnd: Date): Date {
  return addDays(new Date(windowEnd), 5); // Change days here
}
```

### Rate Limiting
Room code attempts are limited to 10/hour per IP. Adjust in:
```typescript
// In api/rooms/join/route.ts
const MAX_ATTEMPTS = 10; // Change limit
const WINDOW_HOURS = 1;  // Change time window
```

## 🧪 Testing

```bash
# Run type checking
yarn tsc --noEmit

# Run linting
yarn lint

# Build for production
yarn build
```

## 🚢 Deployment

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed deployment instructions including:
- Vercel deployment
- Docker containerization
- Environment variable configuration
- Database migration strategies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [DEVELOPMENT.md](./docs/DEVELOPMENT.md) for detailed contribution guidelines.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Authentication via [NextAuth.js](https://next-auth.js.org/)
- Database ORM by [Prisma](https://www.prisma.io/)

## 📧 Support

For questions or issues:
- Open an issue on GitHub
- Check the [documentation](./docs/)
- Contact: support@groupscheduler.com

---

Made with ❤️ for seamless team collaboration
