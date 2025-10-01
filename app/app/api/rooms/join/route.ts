
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// Rate limiting helper
async function checkRateLimit(ipAddress: string): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const attempt = await prisma.roomCodeAttempt.findFirst({
    where: {
      ipAddress,
      windowStart: {
        gte: oneHourAgo,
      },
    },
  });

  if (!attempt) {
    await prisma.roomCodeAttempt.create({
      data: {
        ipAddress,
        attempts: 1,
        windowStart: new Date(),
      },
    });
    return true;
  }

  if (attempt.attempts >= 10) {
    return false;
  }

  await prisma.roomCodeAttempt.update({
    where: { id: attempt.id },
    data: {
      attempts: attempt.attempts + 1,
    },
  });

  return true;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, guestToken } = body;

    if (!code || !name) {
      return NextResponse.json(
        { error: 'Room code and name are required' },
        { status: 400 }
      );
    }

    // Rate limiting
    const ipAddress =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const allowed = await checkRateLimit(ipAddress);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many attempts. Please try again later.' },
        { status: 429 }
      );
    }

    // Find room
    const room = await prisma.room.findUnique({
      where: { code },
    });

    if (!room) {
      return NextResponse.json({ error: 'Invalid room code' }, { status: 404 });
    }

    // Check if room is expired
    if (new Date() > room.expiresAt) {
      return NextResponse.json({ error: 'This room has expired' }, { status: 410 });
    }

    const session = await getServerSession(authOptions);
    const userId = session?.user ? (session.user as any).id : null;

    // Check if participant already exists
    const existingParticipant = await prisma.participant.findFirst({
      where: {
        roomId: room.id,
        OR: [
          userId ? { userId } : {},
          guestToken ? { guestToken } : {},
        ].filter((obj) => Object.keys(obj).length > 0),
      },
    });

    if (existingParticipant) {
      // Update name and last seen
      await prisma.participant.update({
        where: { id: existingParticipant.id },
        data: {
          name,
          lastSeenAt: new Date(),
        },
      });
    } else {
      // Create new participant
      await prisma.participant.create({
        data: {
          roomId: room.id,
          userId,
          guestToken: userId ? null : guestToken,
          name,
          isHost: false,
        },
      });
    }

    return NextResponse.json({
      message: 'Joined room successfully',
      roomId: room.id,
      code: room.code,
    });
  } catch (error) {
    console.error('Join room error:', error);
    return NextResponse.json(
      { error: 'Failed to join room' },
      { status: 500 }
    );
  }
}
