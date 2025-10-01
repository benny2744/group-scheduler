
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import DashboardClient from './_components/dashboard-client';

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/login');
  }

  const userId = (session.user as any)?.id;

  // Fetch user's rooms
  const rooms = await prisma.room.findMany({
    where: {
      hostId: userId,
      isArchived: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      participants: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          participants: true,
          availabilitySlots: true,
        },
      },
    },
  });

  return <DashboardClient rooms={rooms} user={session.user} />;
}
