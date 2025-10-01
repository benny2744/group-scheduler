
import { PrismaClient } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import RoomClient from './_components/room-client';

const prisma = new PrismaClient();

export default async function RoomPage({
  params,
}: {
  params: { code: string };
}) {
  const code = params.code;

  const room = await prisma.room.findUnique({
    where: { code },
    include: {
      host: {
        select: {
          id: true,
          firstName: true,
          email: true,
        },
      },
      participants: {
        select: {
          id: true,
          name: true,
          isHost: true,
          userId: true,
          guestToken: true,
          lastSeenAt: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
      availabilitySlots: {
        include: {
          participant: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!room) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const userId = session?.user ? (session.user as any).id : null;

  return (
    <RoomClient
      room={room}
      currentUserId={userId}
      isHost={room.hostId === userId}
    />
  );
}
